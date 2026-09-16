const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const EventSettings = require('../models/EventSettings');

exports.getAllRegistrations = async (req, res) => {
  try {
    const { eventId, search = '', status = 'all', page = 1, limit = 50 } = req.query;

    if (!eventId) {
      return res.status(400).json({ success: false, message: 'Event ID is required' });
    }

    const query = { eventId: new mongoose.Types.ObjectId(eventId) };

    if (status === 'all' || status === 'ALL') {
      // By default, exclude unsubmitted temporary seat holds (RESERVED) and expired reservations (EXPIRED)
      query['payment.status'] = { $in: ['PENDING', 'VERIFIED', 'REJECTED'] };
    } else {
      const upper = status.toUpperCase();
      if (!['PENDING', 'VERIFIED', 'REJECTED', 'RESERVED', 'EXPIRED'].includes(upper)) {
        return res.status(400).json({ success: false, message: 'Invalid payment status filter' });
      }
      query['payment.status'] = upper;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { registrationId: regex },
        { teamName: regex },
        { leaderName: regex },
        { leaderEmail: regex },
        { leaderPhone: regex },
        { 'payment.transactionId': regex },
        { 'members.name': regex },
        { 'members.registerNumber': regex }
      ];
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit) || 50, 1), 200);
    const skip = (pageNum - 1) * limitNum;

    const [registrations, total] = await Promise.all([
      Registration.find(query).sort({ registeredAt: -1 }).skip(skip).limit(limitNum),
      Registration.countDocuments(query)
    ]);

    return res.json({
      success: true,
      data: registrations,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) }
    });
  } catch (error) {
    console.error('Get all registrations error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch registrations' });
  }
};

function buildIdQuery(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    return { _id: idParam };
  }
  const normalized = String(idParam).trim().toUpperCase();
  return {
    $or: [
      { registerNumber: normalized },
      { 'members.registerNumber': normalized },
      { registrationId: idParam }
    ]
  };
}

exports.getRegistrationById = async (req, res) => {
  try {
    const registration = await Registration.findOne(buildIdQuery(req.params.id)).populate('eventId', 'eventName eventDate venue');
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    return res.json({ success: true, data: registration });
  } catch (error) {
    console.error('Get registration error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch registration details' });
  }
};

exports.verifyRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOne(buildIdQuery(req.params.id));
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const event = await EventSettings.findById(registration.eventId);
    if (event && event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Cannot verify payment: Event is ended and read-only.' });
    }

    if (['RESERVED', 'EXPIRED'].includes(registration.payment?.status)) {
      return res.status(400).json({ success: false, message: 'Cannot verify payment: Participant has not submitted payment proof.' });
    }

    if (registration.payment.status === 'VERIFIED') {
      return res.status(400).json({ success: false, message: 'Payment is already verified' });
    }

    registration.payment.status = 'VERIFIED';
    registration.payment.verifiedAt = new Date();
    registration.payment.rejectionReason = '';

    registration.payment.history.push({
      status: 'VERIFIED',
      timestamp: new Date(),
      rejectionReason: '',
      actionBy: req.user?.username || 'admin'
    });

    await registration.save();
    return res.json({ success: true, message: 'Payment verified successfully', data: registration });
  } catch (error) {
    console.error('Verify payment error:', error);
    return res.status(500).json({ success: false, message: 'Failed to verify payment' });
  }
};

exports.rejectRegistration = async (req, res) => {
  try {
    const { reason } = req.body;
    const registration = await Registration.findOne(buildIdQuery(req.params.id));
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const event = await EventSettings.findById(registration.eventId);
    if (event && event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Cannot reject payment: Event is ended and read-only.' });
    }

    if (['RESERVED', 'EXPIRED'].includes(registration.payment?.status)) {
      return res.status(400).json({ success: false, message: 'Cannot reject payment: Participant has not submitted payment proof.' });
    }

    const rejectionReason = reason ? reason.trim() : 'Payment proof could not be verified';
    registration.payment.status = 'REJECTED';
    registration.payment.rejectionReason = rejectionReason;
    registration.payment.verifiedAt = new Date();

    registration.payment.history.push({
      status: 'REJECTED',
      timestamp: new Date(),
      rejectionReason,
      actionBy: req.user?.username || 'admin'
    });

    await registration.save();
    return res.json({ success: true, message: 'Payment rejected', data: registration });
  } catch (error) {
    console.error('Reject payment error:', error);
    return res.status(500).json({ success: false, message: 'Failed to reject payment' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const { eventId } = req.query;
    if (!eventId) {
      return res.status(400).json({ success: false, message: 'Event ID is required for analytics' });
    }

    const matchObjectId = new mongoose.Types.ObjectId(eventId);

    const [targetSettings, statusCounts, recent, deptLeaderAgg, deptMemberAgg, yearLeaderAgg, yearMemberAgg] = await Promise.all([
      EventSettings.findById(eventId),
      Registration.aggregate([
        { $match: { eventId: matchObjectId } },
        { $group: { _id: '$payment.status', count: { $sum: 1 } } }
      ]),
      Registration.find({ eventId: matchObjectId })
        .sort({ registeredAt: -1 })
        .limit(5)
        .select('leaderName registerNumber teamName payment registeredAt'),
      Registration.aggregate([
        { $match: { eventId: matchObjectId, department: { $ne: '' } } },
        { $group: { _id: '$department', count: { $sum: 1 } } }
      ]),
      Registration.aggregate([
        { $match: { eventId: matchObjectId } },
        { $unwind: '$members' },
        { $group: { _id: '$members.department', count: { $sum: 1 } } }
      ]),
      Registration.aggregate([
        { $match: { eventId: matchObjectId, year: { $ne: '' } } },
        { $group: { _id: '$year', count: { $sum: 1 } } }
      ]),
      Registration.aggregate([
        { $match: { eventId: matchObjectId } },
        { $unwind: '$members' },
        { $group: { _id: '$members.year', count: { $sum: 1 } } }
      ])
    ]);

    if (!targetSettings) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const counts = { PENDING: 0, VERIFIED: 0, REJECTED: 0 };
    statusCounts.forEach(s => { if (s._id) counts[s._id] = s.count; });
    const total = counts.PENDING + counts.VERIFIED + counts.REJECTED;

    const verifiedRegistrations = await Registration.find({ eventId: matchObjectId, 'payment.status': 'VERIFIED' }).select('payment.amountPaid');
    const totalRevenue = verifiedRegistrations.reduce((sum, r) => sum + (r.payment?.amountPaid || 0), 0);

    const deptCounts = {};
    deptLeaderAgg.forEach(d => { if (d._id) deptCounts[d._id] = (deptCounts[d._id] || 0) + d.count; });
    deptMemberAgg.forEach(d => { if (d._id) deptCounts[d._id] = (deptCounts[d._id] || 0) + d.count; });

    const yearCounts = {};
    yearLeaderAgg.forEach(y => { if (y._id) yearCounts[y._id] = (yearCounts[y._id] || 0) + y.count; });
    yearMemberAgg.forEach(y => { if (y._id) yearCounts[y._id] = (yearCounts[y._id] || 0) + y.count; });

    return res.json({
      success: true,
      data: {
        total,
        pending: counts.PENDING,
        verified: counts.VERIFIED,
        rejected: counts.REJECTED,
        totalRevenue,
        deptCounts,
        yearCounts,
        registrationLimit: targetSettings.registrationLimit,
        registeredCount: targetSettings.registeredCount,
        remainingSlots: Math.max(targetSettings.registrationLimit - targetSettings.registeredCount, 0),
        registrationStatus: targetSettings.registrationStatus,
        status: targetSettings.status,
        recentRegistrations: recent
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
};

// ── DELETE REGISTRATION (ADMIN) ───────────────────────────────────────────────
exports.deleteRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const registration = await Registration.findOne(buildIdQuery(id));
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const eventId = registration.eventId;
    await Registration.deleteOne({ _id: registration._id });

    // Sync registeredCount for the event
    const { calculateOccupiedSeats } = require('./registrationController');
    const currentOccupied = await calculateOccupiedSeats(eventId);
    await EventSettings.updateOne({ _id: eventId }, { registeredCount: currentOccupied });

    return res.json({ success: true, message: 'Registration record deleted successfully' });
  } catch (error) {
    console.error('Delete registration error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete registration' });
  }
};
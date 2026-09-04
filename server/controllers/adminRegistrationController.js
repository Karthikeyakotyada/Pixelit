const Registration = require('../models/Registration');
const EventSettings = require('../models/EventSettings');

exports.getAllRegistrations = async (req, res) => {
  try {
    const { search = '', status = 'all', page = 1, limit = 20 } = req.query;

    const query = {};

    if (status !== 'all') {
      if (!['pending', 'verified', 'rejected'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status filter' });
      }
      query.paymentStatus = status;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { teamName: regex },
        { leaderName: regex },
        { leaderEmail: regex },
        { transactionId: regex },
        { 'members.name': regex },
        { 'members.registerNumber': regex }
      ];
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100); // capped so no one can pull everything in one request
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
    console.error('Get registrations error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.getPendingRegistrations = async (req, res) => {
  req.query.status = 'pending';
  return exports.getAllRegistrations(req, res);
};

exports.getRegistrationById = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    return res.json({ success: true, data: registration });
  } catch (error) {
    console.error('Get registration error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.verifyRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    if (registration.paymentStatus === 'verified') {
      return res.status(400).json({ success: false, message: 'Registration is already verified' });
    }

    registration.paymentStatus = 'verified';
    registration.verifiedAt = new Date();
    registration.rejectionReason = undefined;
    await registration.save();

    return res.json({ success: true, message: 'Payment verified', data: registration });
  } catch (error) {
    console.error('Verify error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.rejectRegistration = async (req, res) => {
  try {
    const { reason } = req.body;
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    registration.paymentStatus = 'rejected';
    registration.rejectionReason = reason || 'Payment could not be verified';
    registration.verifiedAt = new Date();
    await registration.save();

    return res.json({ success: true, message: 'Payment rejected', data: registration });
  } catch (error) {
    console.error('Reject error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [statusCounts, settings, recent] = await Promise.all([
      Registration.aggregate([{ $group: { _id: '$paymentStatus', count: { $sum: 1 } } }]),
      EventSettings.findOne(),
      Registration.find().sort({ registeredAt: -1 }).limit(5).select('registrationId teamName paymentStatus registeredAt')
    ]);

    const counts = { pending: 0, verified: 0, rejected: 0 };
    statusCounts.forEach(s => { counts[s._id] = s.count; });
    const total = counts.pending + counts.verified + counts.rejected;

    return res.json({
      success: true,
      data: {
        total,
        pending: counts.pending,
        verified: counts.verified,
        rejected: counts.rejected,
        registrationLimit: settings?.registrationLimit ?? 0,
        registeredCount: settings?.registeredCount ?? 0,
        remainingSlots: settings ? Math.max(settings.registrationLimit - settings.registeredCount, 0) : 0,
        registrationOpen: settings?.registrationOpen ?? false,
        recentRegistrations: recent
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};
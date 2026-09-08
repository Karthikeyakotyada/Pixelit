const { Readable } = require('stream');
const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const EventSettings = require('../models/EventSettings');
const cloudinary = require('../config/cloudinary');

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    Readable.from(buffer).pipe(stream);
  });
}

exports.createRegistration = async (req, res) => {
  let reserved = false;
  let targetEventId;

  try {
    const {
      eventId,
      teamName,
      leaderName,
      registerNumber,
      leaderEmail,
      leaderPhone,
      department,
      section,
      year,
      gender,
      residenceType,
      hostelName,
      roomNumber,
      transactionId
    } = req.body;

    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ success: false, message: 'Valid Event ID is required for registration' });
    }
    targetEventId = eventId;

    if (!registerNumber || !String(registerNumber).trim()) {
      return res.status(400).json({ success: false, message: 'College Register Number is required' });
    }
    const normalizedRegisterNumber = String(registerNumber).trim().toUpperCase();
    if (!/^\d{11}$/.test(normalizedRegisterNumber)) {
      return res.status(400).json({ success: false, message: 'College Register Number must be exactly 11 digits' });
    }

    if (!leaderEmail || !String(leaderEmail).trim()) {
      return res.status(400).json({ success: false, message: 'Leader Email is required' });
    }
    const normalizedEmail = String(leaderEmail).trim().toLowerCase();
    if (!/^[a-zA-Z0-9._%+-]+@klu\.ac\.in$/i.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Email must end with @klu.ac.in (e.g. 21000301234@klu.ac.in)' });
    }

    if (!leaderPhone || !String(leaderPhone).trim()) {
      return res.status(400).json({ success: false, message: 'Leader Phone Number is required' });
    }
    const normalizedPhone = String(leaderPhone).trim();
    if (!/^\d{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ success: false, message: 'Phone Number must be exactly 10 digits' });
    }

    const event = await EventSettings.findById(targetEventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status !== 'ACTIVE' || event.registrationStatus !== 'OPEN') {
      return res.status(400).json({
        success: false,
        message: 'Registrations are currently closed for this event.'
      });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Payment screenshot proof is required' });
    }

    let members = [];
    if (req.body.members !== undefined && req.body.members !== null && req.body.members !== '') {
      try {
        members = typeof req.body.members === 'string' ? JSON.parse(req.body.members) : req.body.members;
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Members must be sent as a valid JSON array' });
      }
    }
    if (!Array.isArray(members)) members = [];

    const mode = event.registrationMode || 'SOLO';
    let validatedTeamSize = 1;

    if (mode === 'SOLO') {
      const declaredSize = req.body.teamSize !== undefined ? Number(req.body.teamSize) : 1;
      if (declaredSize !== 1) {
        return res.status(400).json({ success: false, message: 'Solo event registrations must have teamSize = 1' });
      }
      if (members.length > 0) {
        return res.status(400).json({ success: false, message: 'Solo event registrations cannot include additional team members' });
      }
      validatedTeamSize = 1;
      members = [];
    } else {
      // TEAM MODE
      const declaredSize = req.body.teamSize !== undefined ? Number(req.body.teamSize) : (1 + members.length);
      const minSize = event.minTeamSize || 2;
      const maxSize = event.maxTeamSize || 5;

      if (declaredSize < minSize || declaredSize > maxSize) {
        return res.status(400).json({
          success: false,
          message: `Team size must be between ${minSize} and ${maxSize} members for this event`
        });
      }

      if (members.length !== declaredSize - 1) {
        return res.status(400).json({
          success: false,
          message: `Member count (${members.length}) does not match requested team size (${declaredSize - 1} additional members required for team of ${declaredSize})`
        });
      }
      validatedTeamSize = declaredSize;
    }

    // Normalize and validate member register numbers
    for (let i = 0; i < members.length; i++) {
      const regNum = String(members[i].registerNumber || '').trim().toUpperCase();
      if (!/^\d{11}$/.test(regNum)) {
        return res.status(400).json({
          success: false,
          message: `Team Member ${i + 1} Register Number must be exactly 11 digits`
        });
      }
      members[i].registerNumber = regNum;
    }

    // ATOMIC CAPACITY ENFORCEMENT
    const reservedEvent = await EventSettings.findOneAndUpdate(
      {
        _id: targetEventId,
        status: 'ACTIVE',
        registrationStatus: 'OPEN',
        $expr: { $lt: ['$registeredCount', '$registrationLimit'] }
      },
      { $inc: { registeredCount: 1 } },
      { returnDocument: 'after' }
    );

    if (!reservedEvent) {
      return res.status(409).json({ success: false, message: 'Registration capacity limit reached for this event.' });
    }
    reserved = true;

    if (reservedEvent.registeredCount >= reservedEvent.registrationLimit) {
      reservedEvent.registrationStatus = 'CLOSED';
      await reservedEvent.save();
    }

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'payment-screenshots');
    const amountPaid = (event.feePerMember || 200) * validatedTeamSize;

    const registration = await Registration.create({
      eventId: targetEventId,
      registrationMode: mode,
      teamSize: validatedTeamSize,
      teamName: mode === 'TEAM' && teamName ? teamName.trim() : (teamName ? teamName.trim() : `Solo-${normalizedRegisterNumber}`),
      leaderName: leaderName.trim(),
      registerNumber: normalizedRegisterNumber,
      leaderEmail: leaderEmail.toLowerCase().trim(),
      leaderPhone: leaderPhone.trim(),
      department: department?.trim() || 'N/A',
      section: section?.trim().toUpperCase() || 'N/A',
      year: year || '1',
      gender: gender || 'Other',
      residenceType: residenceType || 'Day Scholar',
      hostelName: hostelName?.trim() || '',
      roomNumber: roomNumber?.trim() || '',
      members,
      payment: {
        transactionId: transactionId.trim(),
        amountPaid,
        paymentScreenshot: {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id
        },
        status: 'PENDING',
        submittedAt: new Date(),
        history: [{
          status: 'PENDING',
          timestamp: new Date(),
          actionBy: 'participant'
        }]
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Registration submitted successfully. Pending payment verification.',
      data: {
        _id: registration._id,
        registerNumber: registration.registerNumber,
        eventName: event.eventName,
        teamName: registration.teamName,
        amountPaid: registration.payment.amountPaid,
        paymentStatus: registration.payment.status
      }
    });

  } catch (error) {
    if (reserved && targetEventId) {
      await EventSettings.findByIdAndUpdate(targetEventId, { $inc: { registeredCount: -1 } });
    }

    if (error.code === 11000) {
      const keyStr = JSON.stringify(error.keyPattern || {});
      const friendlyField = keyStr.includes('transactionId')
        ? 'Transaction ID'
        : keyStr.includes('leaderEmail') ? 'Email'
        : keyStr.includes('teamName') ? 'Team Name'
        : keyStr.includes('registerNumber') ? 'Register Number'
        : 'A registered field';
      return res.status(409).json({ success: false, message: `${friendlyField} is already registered for this event` });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: error.message });
    }

    console.error('Create registration error:', error);
    return res.status(500).json({ success: false, message: `Registration failed: ${error.message}` });
  }
};

// ── RESUBMIT PAYMENT PROOF ──────────────────────────────────────────────────
exports.resubmitPayment = async (req, res) => {
  try {
    const targetId = req.params.registrationId || req.params.id;
    const transactionId = req.body?.transactionId;

    let registration = null;
    if (mongoose.Types.ObjectId.isValid(targetId)) {
      registration = await Registration.findById(targetId);
    }
    if (!registration) {
      const normalized = String(targetId).trim().toUpperCase();
      registration = await Registration.findOne({
        $or: [{ registerNumber: normalized }, { registrationId: targetId }]
      });
    }

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration record not found' });
    }

    if (registration.payment.status !== 'REJECTED') {
      return res.status(400).json({ success: false, message: 'Payment resubmission is only allowed for REJECTED payments.' });
    }

    if (transactionId) {
      registration.payment.transactionId = transactionId.trim();
    }

    if (req.file) {
      if (registration.payment.paymentScreenshot?.publicId) {
        await cloudinary.uploader.destroy(registration.payment.paymentScreenshot.publicId).catch(() => {});
      }
      const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'payment-screenshots');
      registration.payment.paymentScreenshot = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id
      };
    }

    registration.payment.status = 'PENDING';
    registration.payment.rejectionReason = '';
    registration.payment.submittedAt = new Date();

    registration.payment.history.push({
      status: 'PENDING',
      timestamp: new Date(),
      rejectionReason: 'Resubmitted payment proof by participant',
      actionBy: 'participant'
    });

    await registration.save();

    return res.json({
      success: true,
      message: 'New payment proof resubmitted successfully. Pending admin review.',
      data: {
        _id: registration._id,
        paymentStatus: registration.payment.status
      }
    });
  } catch (error) {
    console.error('Resubmit payment error:', error);
    return res.status(500).json({ success: false, message: 'Failed to resubmit payment proof' });
  }
};

// ── VERIFY STATUS BY COLLEGE REGISTER NUMBER ───────────────────────────────
exports.getRegistrationStatus = async (req, res) => {
  try {
    const rawInput = req.params.registerNumber || '';
    const normalized = String(rawInput).trim().toUpperCase();

    if (!normalized) {
      return res.status(400).json({ success: false, message: 'College Register Number is required' });
    }

    const query = {
      $or: [
        { registerNumber: normalized },
        { "members.registerNumber": normalized }
      ]
    };

    const registrations = await Registration.find(query)
      .populate('eventId', 'eventName tagline eventDate venue venueAddress status feePerMember registrationMode whatsappGroups')
      .sort({ registeredAt: -1 })
      .lean();

    if (!registrations || registrations.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No registration records found for College Register Number: ${normalized}`
      });
    }

    const formatted = registrations.map((reg) => ({
      _id: reg._id,
      eventId: reg.eventId?._id,
      eventName: reg.eventId?.eventName || 'Event',
      eventTagline: reg.eventId?.tagline || '',
      eventDate: reg.eventId?.eventDate || '',
      venue: reg.eventId?.venue || '',
      venueAddress: reg.eventId?.venueAddress || '',
      whatsappGroups: reg.eventId?.whatsappGroups || [],
      registrationMode: reg.registrationMode,
      teamName: reg.teamName,
      leaderName: reg.leaderName,
      registerNumber: reg.registerNumber,
      leaderEmail: reg.leaderEmail,
      leaderPhone: reg.leaderPhone,
      department: reg.department,
      section: reg.section,
      year: reg.year,
      gender: reg.gender,
      residenceType: reg.residenceType,
      hostelName: reg.hostelName,
      roomNumber: reg.roomNumber,
      teamSize: reg.teamSize,
      members: (reg.members || []).map((m) => ({
        name: m.name,
        registerNumber: m.registerNumber,
        department: m.department,
        section: m.section,
        year: m.year,
        gender: m.gender,
        residenceType: m.residenceType,
        hostelName: m.hostelName,
        roomNumber: m.roomNumber
      })),
      amountPaid: reg.payment?.amountPaid || 0,
      transactionId: reg.payment?.transactionId || '',
      paymentStatus: reg.payment?.status || 'PENDING',
      rejectionReason: reg.payment?.status === 'REJECTED' ? reg.payment?.rejectionReason : undefined,
      registeredAt: reg.registeredAt
    }));

    return res.json({
      success: true,
      data: formatted
    });
  } catch (error) {
    console.error('Status lookup error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve registration status' });
  }
};

// ── CHECK ELIGIBILITY ───────────────────────────────────────────────────────
exports.checkEligibility = async (req, res) => {
  try {
    const { eventId, teamName, leaderEmail, transactionId, registerNumbers } = req.body;

    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ success: false, message: 'Event ID is required' });
    }

    const event = await EventSettings.findById(eventId).lean();
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status !== 'ACTIVE' || event.registrationStatus !== 'OPEN') {
      return res.json({ success: true, eligible: false, reason: 'Registrations are closed for this event.' });
    }

    if (event.registeredCount >= event.registrationLimit) {
      return res.json({ success: true, eligible: false, reason: 'Registration capacity limit reached.' });
    }

    const conflicts = [];

    if (teamName && teamName.trim()) {
      const exists = await Registration.exists({ eventId, teamName: teamName.trim() });
      if (exists) conflicts.push('Team name is already taken for this event');
    }

    if (leaderEmail && leaderEmail.trim()) {
      const exists = await Registration.exists({ eventId, leaderEmail: leaderEmail.toLowerCase().trim() });
      if (exists) conflicts.push('Leader email is already registered for this event');
    }

    if (transactionId && transactionId.trim()) {
      const exists = await Registration.exists({ eventId, 'payment.transactionId': transactionId.trim() });
      if (exists) conflicts.push('Transaction ID has already been submitted for this event');
    }

    if (Array.isArray(registerNumbers) && registerNumbers.length > 0) {
      const upper = registerNumbers.map((r) => String(r).toUpperCase().trim());
      const existing = await Registration.find({
        eventId,
        $or: [
          { registerNumber: { $in: upper } },
          { 'members.registerNumber': { $in: upper } }
        ]
      }).select('registerNumber members.registerNumber').lean();

      const taken = new Set();
      existing.forEach((reg) => {
        if (upper.includes(reg.registerNumber)) taken.add(reg.registerNumber);
        (reg.members || []).forEach((m) => {
          if (upper.includes(m.registerNumber)) taken.add(m.registerNumber);
        });
      });

      if (taken.size > 0) {
        conflicts.push(`Register number(s) already registered for this event: ${[...taken].join(', ')}`);
      }
    }

    return res.json({
      success: true,
      eligible: conflicts.length === 0,
      conflicts,
      remainingSlots: Math.max(event.registrationLimit - event.registeredCount, 0)
    });
  } catch (error) {
    console.error('Check eligibility error:', error);
    return res.status(500).json({ success: false, message: 'Eligibility check failed' });
  }
};
const { Readable } = require('stream');
const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const EventSettings = require('../models/EventSettings');
const cloudinary = require('../config/cloudinary');

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timeoutTimer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('Cloudinary image upload timed out after 30 seconds. Please try uploading a smaller image.'));
      }
    }, 30000);

    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        clearTimeout(timeoutTimer);
        if (settled) return;
        settled = true;
        if (error) return reject(error);
        resolve(result);
      }
    );

    const readStream = Readable.from(buffer);
    readStream.on('error', (err) => {
      clearTimeout(timeoutTimer);
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    uploadStream.on('error', (err) => {
      clearTimeout(timeoutTimer);
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    readStream.pipe(uploadStream);
  });
}

// ── CALCULATE OCCUPIED SEATS ────────────────────────────────────────────────
const calculateOccupiedSeats = async (eventId) => {
  const now = new Date();
  const objId = mongoose.Types.ObjectId.isValid(eventId) ? new mongoose.Types.ObjectId(eventId) : eventId;
  const result = await Registration.aggregate([
    {
      $match: {
        eventId: objId,
        $or: [
          { 'payment.status': { $in: ['PENDING', 'VERIFIED'] } },
          { reservationStatus: { $in: ['PENDING', 'APPROVED'] } },
          {
            $and: [
              { $or: [{ reservationStatus: 'RESERVED' }, { 'payment.status': 'RESERVED' }] },
              { reservationExpiresAt: { $gt: now } }
            ]
          }
        ]
      }
    },
    {
      $group: {
        _id: null,
        totalSeats: { $sum: '$teamSize' }
      }
    }
  ]);
  return result.length > 0 ? result[0].totalSeats : 0;
};

exports.calculateOccupiedSeats = calculateOccupiedSeats;

// ── STEP 1: RESERVE TEMPORARY SEAT (5 MINS) ──────────────────────────────────
exports.reserveSeat = async (req, res) => {
  try {
    const {
      eventId,
      teamName,
      leaderName,
      registerNumber,
      leaderEmail,
      leaderPhone,
      collegeName,
      department,
      section,
      year,
      gender,
      residenceType,
      hostelName,
      roomNumber
    } = req.body;

    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ success: false, message: 'Valid Event ID is required for registration' });
    }

    if (!registerNumber || !String(registerNumber).trim()) {
      return res.status(400).json({ success: false, message: 'College Register Number is required' });
    }
    const normalizedRegisterNumber = String(registerNumber).trim().toUpperCase();
    if (!/^\d{9,11}$/.test(normalizedRegisterNumber)) {
      return res.status(400).json({ success: false, message: 'College Register Number must be 9 to 11 digits' });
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

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status !== 'ACTIVE' || event.registrationStatus !== 'OPEN') {
      return res.status(400).json({
        success: false,
        message: 'Registrations are currently closed for this event.'
      });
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
      validatedTeamSize = 1;
      members = [];
    } else {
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

    for (let i = 0; i < members.length; i++) {
      const regNum = String(members[i].registerNumber || '').trim().toUpperCase();
      if (!/^\d{9,11}$/.test(regNum)) {
        return res.status(400).json({
          success: false,
          message: `Team Member ${i + 1} Register Number must be 9 to 11 digits`
        });
      }
      members[i].registerNumber = regNum;
    }

    const now = new Date();
    const allRegNumbers = [normalizedRegisterNumber, ...members.map(m => m.registerNumber)];

    // Check if an existing registration or reservation exists for this event
    let existingReg = await Registration.findOne({
      eventId,
      $or: [
        { registerNumber: { $in: allRegNumbers } },
        { leaderEmail: normalizedEmail },
        { 'members.registerNumber': { $in: allRegNumbers } }
      ]
    });

    if (existingReg) {
      const pStatus = existingReg.payment?.status;
      const rStatus = existingReg.reservationStatus;

      // CASE 3: Actual submitted registration exists (PENDING, VERIFIED/APPROVED, REJECTED)
      if (['PENDING', 'VERIFIED', 'APPROVED', 'REJECTED'].includes(pStatus) || ['PENDING', 'APPROVED', 'REJECTED'].includes(rStatus)) {
        return res.status(409).json({
          success: false,
          message: 'This Register Number or Email is already registered for this event.'
        });
      }

      // CASE 1: Existing reservation is RESERVED and reservationExpiresAt is still in the future
      if (
        (rStatus === 'RESERVED' || pStatus === 'RESERVED') &&
        existingReg.reservationExpiresAt &&
        new Date(existingReg.reservationExpiresAt) > now
      ) {
        existingReg.leaderName = leaderName.trim();
        existingReg.leaderPhone = normalizedPhone;
        existingReg.collegeName = collegeName?.trim() || 'Kalasalingam Academy of Research and Education';
        existingReg.department = department?.trim() || 'N/A';
        existingReg.section = section?.trim().toUpperCase() || 'N/A';
        existingReg.year = year || '1';
        existingReg.gender = gender || 'Other';
        existingReg.residenceType = residenceType || 'Day Scholar';
        existingReg.hostelName = hostelName?.trim() || '';
        existingReg.roomNumber = roomNumber?.trim() || '';
        existingReg.teamSize = validatedTeamSize;
        existingReg.members = members;
        await existingReg.save();

        const currentOccupied = await calculateOccupiedSeats(eventId);
        await EventSettings.updateOne({ _id: eventId }, { registeredCount: currentOccupied });

        return res.status(200).json({
          success: true,
          message: 'Active seat reservation refreshed.',
          data: {
            reservationId: existingReg._id,
            registrationId: existingReg._id,
            eventId,
            teamSize: validatedTeamSize,
            reservationExpiresAt: existingReg.reservationExpiresAt,
            serverTime: new Date()
          }
        });
      }

      // CASE 2: Existing reservation is RESERVED/EXPIRED BUT reservationExpiresAt has passed
      // Treat as expired, recalculate capacity and re-reserve atomically
      const currentOccupied = await calculateOccupiedSeats(eventId);
      await EventSettings.updateOne({ _id: eventId }, { registeredCount: currentOccupied });

      const reservedEvent = await EventSettings.findOneAndUpdate(
        {
          _id: eventId,
          status: 'ACTIVE',
          registrationStatus: 'OPEN',
          $expr: {
            $lte: [{ $add: [{ $ifNull: ['$registeredCount', 0] }, validatedTeamSize] }, '$registrationLimit']
          }
        },
        {
          $inc: { registeredCount: validatedTeamSize }
        },
        { returnDocument: 'after' }
      );

      if (!reservedEvent) {
        return res.status(409).json({
          success: false,
          message: 'Sorry, no seats are currently available for this event.'
        });
      }

      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins hold
      existingReg.reservationStatus = 'RESERVED';
      existingReg.reservationExpiresAt = expiresAt;
      existingReg.reservedAt = new Date();
      existingReg.registeredAt = null;
      existingReg.registrationMode = mode;
      existingReg.teamSize = validatedTeamSize;
      existingReg.teamName = mode === 'TEAM' && teamName ? teamName.trim() : (teamName ? teamName.trim() : `Solo-${normalizedRegisterNumber}`);
      existingReg.leaderName = leaderName.trim();
      existingReg.registerNumber = normalizedRegisterNumber;
      existingReg.leaderEmail = normalizedEmail;
      existingReg.leaderPhone = normalizedPhone;
      existingReg.collegeName = collegeName?.trim() || 'Kalasalingam Academy of Research and Education';
      existingReg.department = department?.trim() || 'N/A';
      existingReg.section = section?.trim().toUpperCase() || 'N/A';
      existingReg.year = year || '1';
      existingReg.gender = gender || 'Other';
      existingReg.residenceType = residenceType || 'Day Scholar';
      existingReg.hostelName = hostelName?.trim() || '';
      existingReg.roomNumber = roomNumber?.trim() || '';
      existingReg.members = members;
      existingReg.payment = {
        transactionId: '',
        amountPaid: (event.feePerMember || 200) * validatedTeamSize,
        paymentScreenshot: { url: '', publicId: '' },
        status: 'RESERVED',
        submittedAt: null
      };

      try {
        await existingReg.save();
      } catch (saveErr) {
        await EventSettings.findByIdAndUpdate(eventId, { $inc: { registeredCount: -validatedTeamSize } });
        throw saveErr;
      }

      return res.status(200).json({
        success: true,
        message: 'Seat reserved for 5 minutes',
        data: {
          reservationId: existingReg._id,
          registrationId: existingReg._id,
          eventId,
          teamSize: validatedTeamSize,
          reservationExpiresAt: expiresAt,
          serverTime: new Date()
        }
      });
    }

    // New registration reservation — Sync count & check capacity
    const currentOccupied = await calculateOccupiedSeats(eventId);
    await EventSettings.updateOne({ _id: eventId }, { registeredCount: currentOccupied });

    const reservedEvent = await EventSettings.findOneAndUpdate(
      {
        _id: eventId,
        status: 'ACTIVE',
        registrationStatus: 'OPEN',
        $expr: {
          $lte: [{ $add: [{ $ifNull: ['$registeredCount', 0] }, validatedTeamSize] }, '$registrationLimit']
        }
      },
      {
        $inc: { registeredCount: validatedTeamSize }
      },
      { returnDocument: 'after' }
    );

    if (!reservedEvent) {
      return res.status(409).json({
        success: false,
        message: 'Sorry, no seats are currently available for this event.'
      });
    }

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins hold
    const amountPaid = (event.feePerMember || 200) * validatedTeamSize;

    let registration;
    try {
      registration = await Registration.create({
        eventId,
        registrationMode: mode,
        teamSize: validatedTeamSize,
        teamName: mode === 'TEAM' && teamName ? teamName.trim() : (teamName ? teamName.trim() : `Solo-${normalizedRegisterNumber}`),
        leaderName: leaderName.trim(),
        registerNumber: normalizedRegisterNumber,
        leaderEmail: normalizedEmail,
        leaderPhone: normalizedPhone,
        collegeName: collegeName?.trim() || 'Kalasalingam Academy of Research and Education',
        department: department?.trim() || 'N/A',
        section: section?.trim().toUpperCase() || 'N/A',
        year: year || '1',
        gender: gender || 'Other',
        residenceType: residenceType || 'Day Scholar',
        hostelName: hostelName?.trim() || '',
        roomNumber: roomNumber?.trim() || '',
        members,
        reservationStatus: 'RESERVED',
        reservationExpiresAt: expiresAt,
        reservedAt: new Date(),
        registeredAt: null,
        payment: {
          transactionId: '',
          amountPaid,
          paymentScreenshot: { url: '', publicId: '' },
          status: 'RESERVED',
          submittedAt: null
        }
      });
    } catch (createErr) {
      await EventSettings.findByIdAndUpdate(eventId, { $inc: { registeredCount: -validatedTeamSize } });
      throw createErr;
    }

    return res.status(201).json({
      success: true,
      message: 'Seat reserved for 5 minutes',
      data: {
        reservationId: registration._id,
        registrationId: registration._id,
        eventId,
        teamSize: validatedTeamSize,
        reservationExpiresAt: expiresAt,
        serverTime: new Date()
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'This Register Number or Email is already registered for this event.' });
    }
    console.error('Reserve seat error:', error);
    return res.status(500).json({ success: false, message: `Seat reservation failed: ${error.message}` });
  }
};

// ── STEP 3: CONFIRM PAYMENT & TRANSITION TO PENDING REVIEW ────────────────
exports.confirmPayment = async (req, res) => {
  try {
    const { reservationId, registrationId, transactionId, registerNumber } = req.body;
    const targetId = reservationId || registrationId;

    if (!transactionId || !String(transactionId).trim()) {
      return res.status(400).json({ success: false, message: '12-Digit Transaction UTR / Ref Number is required' });
    }
    const normalizedTxnId = String(transactionId).trim();
    if (!/^\d{12}$/.test(normalizedTxnId)) {
      return res.status(400).json({ success: false, message: 'Transaction UTR / Ref Number must be exactly 12 digits' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Payment screenshot proof is required' });
    }

    let registration = null;
    if (targetId && mongoose.Types.ObjectId.isValid(targetId)) {
      registration = await Registration.findById(targetId);
    }
    if (!registration && registerNumber) {
      const normalized = String(registerNumber).trim().toUpperCase();
      registration = await Registration.findOne({ registerNumber: normalized }).sort({ createdAt: -1 });
    }

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Seat reservation record not found. Please start registration again.' });
    }

    const now = Date.now();
    const expiresAt = registration.reservationExpiresAt ? new Date(registration.reservationExpiresAt).getTime() : 0;

    // Strict server-side 5-minute reservation expiry check
    if (
      registration.reservationStatus === 'EXPIRED' ||
      registration.payment?.status === 'EXPIRED' ||
      (registration.reservationStatus === 'RESERVED' && expiresAt > 0 && expiresAt <= now)
    ) {
      registration.reservationStatus = 'EXPIRED';
      registration.payment.status = 'EXPIRED';
      await registration.save();
      return res.status(400).json({
        success: false,
        message: 'Your 5-minute seat reservation has expired. Please start the registration again to reserve a new seat.'
      });
    }

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'payment-screenshots');

    const submittedDate = new Date();
    registration.payment.transactionId = normalizedTxnId;
    registration.payment.paymentScreenshot = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id
    };
    registration.payment.status = 'PENDING'; // Transition RESERVED -> PENDING_REVIEW
    registration.payment.submittedAt = submittedDate;
    registration.payment.history.push({
      status: 'PENDING',
      timestamp: submittedDate,
      actionBy: 'participant'
    });
    registration.reservationStatus = 'PENDING'; // Transition RESERVED -> PENDING_REVIEW
    registration.registeredAt = submittedDate;
    registration.reservationExpiresAt = null; // Invalidate/clear active 5-minute hold timer

    await registration.save();

    return res.status(200).json({
      success: true,
      message: 'Registration submitted successfully. Pending payment verification.',
      data: {
        _id: registration._id,
        registerNumber: registration.registerNumber,
        paymentStatus: registration.payment.status,
        submittedAt: registration.payment.submittedAt
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Transaction ID is already submitted for another registration' });
    }
    console.error('Confirm payment error:', error);
    return res.status(500).json({ success: false, message: `Payment submission failed: ${error.message}` });
  }
};

// ── CREATEREGISTRATION (LEGACY COMBINED 1-STEP ROUTE) ────────────────────────
exports.createRegistration = async (req, res) => {
  try {
    const reserveRes = await new Promise((resolve) => {
      const mockRes = {
        status: (code) => ({
          json: (data) => resolve({ statusCode: code, data })
        })
      };
      exports.reserveSeat(req, mockRes);
    });

    if (reserveRes.statusCode !== 200 && reserveRes.statusCode !== 201) {
      return res.status(reserveRes.statusCode).json(reserveRes.data);
    }

    req.body.reservationId = reserveRes.data.data.reservationId;
    return exports.confirmPayment(req, res);
  } catch (err) {
    console.error('Combined createRegistration error:', err);
    return res.status(500).json({ success: false, message: err.message });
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

    if (transactionId && transactionId.trim()) {
      const normalizedTxnId = transactionId.trim();
      if (!/^\d{12}$/.test(normalizedTxnId)) {
        return res.status(400).json({ success: false, message: 'Transaction UTR / Ref Number must be exactly 12 digits' });
      }
      registration.payment.transactionId = normalizedTxnId;
    }

    if (req.file) {
      if (registration.payment.paymentScreenshot?.publicId) {
        await cloudinary.uploader.destroy(registration.payment.paymentScreenshot.publicId).catch(() => { });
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
// Participant status lookup ONLY returns actual submitted registrations (PENDING, VERIFIED/APPROVED, REJECTED).
// It strictly excludes temporary RESERVED and EXPIRED seat holds.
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
      ],
      'payment.status': { $in: ['PENDING', 'VERIFIED', 'APPROVED', 'REJECTED'] },
      reservationStatus: { $nin: ['RESERVED', 'EXPIRED'] }
    };

    const registrations = await Registration.find(query)
      .populate('eventId', 'eventName tagline eventDate venue venueAddress status feePerMember registrationMode whatsappGroups')
      .sort({ registeredAt: -1, createdAt: -1 })
      .lean();

    const activeOnlyRegistrations = (registrations || []).filter(
      (reg) => reg.eventId && reg.eventId.status !== 'ENDED'
    );

    if (activeOnlyRegistrations.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No active event registration records found for College Register Number: ${normalized}`
      });
    }

    const formatted = activeOnlyRegistrations.map((reg) => ({
      _id: reg._id,
      eventId: reg.eventId?._id,
      eventName: reg.eventId?.eventName || 'Event',
      eventStatus: reg.eventId?.status || 'ACTIVE',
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
      registeredAt: reg.registeredAt || reg.payment?.submittedAt || reg.createdAt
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
    const now = new Date();

    if (teamName && teamName.trim()) {
      const exists = await Registration.exists({
        eventId,
        teamName: teamName.trim(),
        $or: [
          { 'payment.status': { $in: ['PENDING', 'VERIFIED', 'APPROVED', 'REJECTED'] } },
          { reservationStatus: 'RESERVED', reservationExpiresAt: { $gt: now } }
        ]
      });
      if (exists) conflicts.push('Team name is already taken for this event');
    }

    if (leaderEmail && leaderEmail.trim()) {
      const exists = await Registration.exists({
        eventId,
        leaderEmail: leaderEmail.toLowerCase().trim(),
        $or: [
          { 'payment.status': { $in: ['PENDING', 'VERIFIED', 'APPROVED', 'REJECTED'] } },
          { reservationStatus: 'RESERVED', reservationExpiresAt: { $gt: now } }
        ]
      });
      if (exists) conflicts.push('Leader email is already registered for this event');
    }

    if (transactionId && transactionId.trim()) {
      const exists = await Registration.exists({
        eventId,
        'payment.transactionId': transactionId.trim(),
        'payment.status': { $in: ['PENDING', 'VERIFIED', 'APPROVED', 'REJECTED'] }
      });
      if (exists) conflicts.push('Transaction ID has already been submitted for this event');
    }

    if (Array.isArray(registerNumbers) && registerNumbers.length > 0) {
      const upper = registerNumbers.map((r) => String(r).toUpperCase().trim());
      const existing = await Registration.find({
        eventId,
        $or: [
          { 'payment.status': { $in: ['PENDING', 'VERIFIED', 'APPROVED', 'REJECTED'] } },
          { reservationStatus: 'RESERVED', reservationExpiresAt: { $gt: now } }
        ],
        $and: [
          {
            $or: [
              { registerNumber: { $in: upper } },
              { 'members.registerNumber': { $in: upper } }
            ]
          }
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
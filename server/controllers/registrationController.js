const crypto = require('crypto');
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

function generateRegistrationId() {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `REG-${year}-${random}`;
}

exports.createRegistration = async (req, res) => {
  let reserved = false;
  let settingsId;

  try {
    const settings = await EventSettings.findOne();
    if (!settings) {
      return res.status(500).json({ success: false, message: 'Event settings not configured' });
    }
    settingsId = settings._id;

    if (!settings.registrationOpen) {
      return res.status(400).json({ success: false, message: 'Registrations are currently closed' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Payment screenshot is required' });
    }

    const { teamName, leaderName, leaderEmail, leaderPhone, transactionId } = req.body;

    let members;
    try {
      members = JSON.parse(req.body.members);
    } catch (e) {
      return res.status(400).json({ success: false, message: 'Members must be sent as a JSON array' });
    }

    if (!Array.isArray(members) || members.length < settings.minTeamSize || members.length > settings.maxTeamSize) {
      return res.status(400).json({
        success: false,
        message: `Team size must be between ${settings.minTeamSize} and ${settings.maxTeamSize} members`
      });
    }

    // Atomic capacity check + reservation. Only one request can win this
    // when the count is one below the limit — no matter how many arrive
    // at the exact same instant. This is the Section 26 requirement.
    const reservedSettings = await EventSettings.findOneAndUpdate(
      { _id: settingsId, $expr: { $lt: ['$registeredCount', '$registrationLimit'] } },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!reservedSettings) {
      return res.status(409).json({ success: false, message: 'Registration limit reached' });
    }
    reserved = true;

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'payment-screenshots');

    const amountPaid = settings.feePerMember * members.length;

    let registration;
    try {
      console.log("🔥 SAVING TO DATABASE NAME:", mongoose.connection.name);
      console.log("1. RAW DATA FROM FRONTEND:", req.body);
      registration = await Registration.create({
        registrationId: generateRegistrationId(),
        teamName,
        leaderName,
        leaderEmail,
        leaderPhone,
        members,
        transactionId,
        paymentScreenshot: {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id
        },
        amountPaid,
        paymentStatus: 'pending'
      });
      console.log("2. DATA AFTER MONGOOSE FILTERS IT:", registration);
      console.log('SUCCESSFULLY SAVED TO MONGODB:', registration);
    } catch (saveError) {
      console.error('FAILED TO SAVE TO MONGODB:', saveError);
      throw saveError;
    }

    return res.status(201).json({
      success: true,
      message: 'Registration submitted successfully. Pending verification.',
      data: {
        registrationId: registration.registrationId,
        teamName: registration.teamName,
        amountPaid: registration.amountPaid,
        paymentStatus: registration.paymentStatus
      }
    });

  } catch (error) {
    // If we reserved a slot but saving failed for any reason, give the
    // slot back — otherwise failed attempts permanently eat into the limit.
    if (reserved && settingsId) {
      await EventSettings.findByIdAndUpdate(settingsId, { $inc: { registeredCount: -1 } });
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      const friendlyField = field.includes('registerNumber')
        ? 'One of the member register numbers'
        : field === 'transactionId' ? 'Transaction ID'
        : field === 'teamName' ? 'Team name'
        : field === 'leaderEmail' ? 'Leader email'
        : field;
      return res.status(409).json({ success: false, message: `${friendlyField} is already registered` });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, error: error.message, message: error.message });
    }

    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
};

exports.getRegistrationStatus = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const registration = await Registration.findOne({ registrationId }).select(
      'registrationId teamName paymentStatus rejectionReason amountPaid registeredAt verifiedAt'
    );

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    return res.json({ success: true, data: registration });
  } catch (error) {
    console.error('Status check error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};
exports.checkEligibility = async (req, res) => {
  try {
    const settings = await EventSettings.findOne();
    if (!settings) {
      return res.status(500).json({ success: false, message: 'Event settings not configured' });
    }

    if (!settings.registrationOpen) {
      return res.json({ success: true, eligible: false, reason: 'Registrations are currently closed' });
    }

    if (settings.registeredCount >= settings.registrationLimit) {
      return res.json({ success: true, eligible: false, reason: 'Registration limit reached' });
    }

    const { teamName, leaderEmail, transactionId, registerNumbers } = req.body;
    const conflicts = [];

    if (teamName) {
      const exists = await Registration.exists({ teamName: teamName.trim() });
      if (exists) conflicts.push('Team name is already taken');
    }

    if (leaderEmail) {
      const exists = await Registration.exists({ leaderEmail: leaderEmail.toLowerCase().trim() });
      if (exists) conflicts.push('Leader email is already registered');
    }

    if (transactionId) {
      const exists = await Registration.exists({ transactionId: transactionId.trim() });
      if (exists) conflicts.push('Transaction ID has already been used');
    }

    if (Array.isArray(registerNumbers) && registerNumbers.length > 0) {
      const upper = registerNumbers.map((r) => r.toUpperCase().trim());
      const existing = await Registration.find({ 'members.registerNumber': { $in: upper } }).select('members.registerNumber');
      const taken = new Set();
      existing.forEach((reg) => {
        reg.members.forEach((m) => {
          if (upper.includes(m.registerNumber)) taken.add(m.registerNumber);
        });
      });
      if (taken.size > 0) {
        conflicts.push(`Register number(s) already registered: ${[...taken].join(', ')}`);
      }
    }

    return res.json({
      success: true,
      eligible: conflicts.length === 0,
      conflicts,
      remainingSlots: settings.registrationLimit - settings.registeredCount
    });
  } catch (error) {
    console.error('Check eligibility error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};
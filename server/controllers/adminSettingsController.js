const EventSettings = require('../models/EventSettings');
const Registration = require('../models/Registration');
const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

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

// ── SYSTEM OVERVIEW ────────────────────────────────────────────────────────
exports.getOverviewStats = async (req, res) => {
  try {
    const [totalEvents, activeEvents, draftEvents, endedEvents, recentRegistrations] = await Promise.all([
      EventSettings.countDocuments(),
      EventSettings.countDocuments({ status: 'ACTIVE' }),
      EventSettings.countDocuments({ status: 'DRAFT' }),
      EventSettings.countDocuments({ status: 'ENDED' }),
      Registration.find()
        .sort({ registeredAt: -1 })
        .limit(10)
        .populate('eventId', 'eventName')
        .select('leaderName registerNumber teamName payment registeredAt eventId')
    ]);

    return res.json({
      success: true,
      data: {
        totalEvents,
        activeEvents,
        draftEvents,
        endedEvents,
        recentRegistrations
      }
    });
  } catch (error) {
    console.error('System overview stats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch system overview stats' });
  }
};

// ── GET ALL EVENTS ──────────────────────────────────────────────────────────
exports.getAllEvents = async (req, res) => {
  try {
    const events = await EventSettings.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: events });
  } catch (error) {
    console.error('Get all events error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch events' });
  }
};

// ── GET EVENT BY ID / SETTINGS ──────────────────────────────────────────────
exports.getSettings = async (req, res) => {
  try {
    const { eventId } = req.query;
    if (!eventId) {
      // Return first active event or first draft if no eventId specified
      const fallback = await EventSettings.findOne({ status: 'ACTIVE' }) || await EventSettings.findOne().sort({ createdAt: -1 });
      if (!fallback) {
        return res.status(404).json({ success: false, message: 'No events found' });
      }
      return res.json({ success: true, data: fallback });
    }

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    return res.json({ success: true, data: event });
  } catch (error) {
    console.error('Get event settings error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch event settings' });
  }
};

// ── CREATE EVENT (DRAFT) ─────────────────────────────────────────────────────
exports.createEvent = async (req, res) => {
  try {
    const {
      eventName, tagline, eventDescription, eventDate, startTime, endTime,
      venue, venueAddress, registrationLimit, feePerMember, registrationMode, minTeamSize, maxTeamSize,
      upiId, instructions, contactEmail, contactPhone
    } = req.body;

    if (!eventName || !registrationLimit) {
      return res.status(400).json({ success: false, message: 'Event name and registration limit are required' });
    }

    const regLimitNum = Number(registrationLimit);
    if (!Number.isInteger(regLimitNum) || regLimitNum < 1) {
      return res.status(400).json({ success: false, message: 'Capacity limit must be a positive natural number (1 or greater)' });
    }

    const mode = (registrationMode || 'SOLO').toUpperCase();
    if (!['SOLO', 'TEAM'].includes(mode)) {
      return res.status(400).json({ success: false, message: 'Registration mode must be SOLO or TEAM' });
    }

    let finalMin = 1;
    let finalMax = 1;

    if (mode === 'SOLO') {
      finalMin = 1;
      finalMax = 1;
    } else {
      finalMin = Number(minTeamSize) || 2;
      finalMax = Number(maxTeamSize) || finalMin;
      if (finalMin < 2) {
        return res.status(400).json({ success: false, message: 'Minimum team size for TEAM mode must be at least 2' });
      }
      if (finalMax < finalMin) {
        return res.status(400).json({ success: false, message: 'Maximum team size must be greater than or equal to minimum team size' });
      }
    }

    const newEvent = new EventSettings({
      eventName: eventName.trim(),
      tagline: tagline ? tagline.trim() : '',
      eventDescription: eventDescription ? eventDescription.trim() : '',
      eventDate: eventDate ? eventDate.trim() : '',
      startTime: startTime ? startTime.trim() : '',
      endTime: endTime ? endTime.trim() : '',
      venue: venue ? venue.trim() : '',
      venueAddress: venueAddress ? venueAddress.trim() : '',
      registrationLimit: Number(registrationLimit) || 150,
      registeredCount: 0,
      feePerMember: Number(feePerMember) || 200,
      registrationMode: mode,
      minTeamSize: finalMin,
      maxTeamSize: finalMax,
      upiId: upiId ? upiId.trim() : '',
      instructions: instructions ? instructions.trim() : '',
      contactEmail: contactEmail ? contactEmail.trim() : '',
      contactPhone: contactPhone ? contactPhone.trim() : '',
      status: 'DRAFT',
      registrationStatus: 'CLOSED',
      formFields: req.body.formFields ? {
        showDepartment: req.body.formFields.showDepartment !== false,
        showYear: req.body.formFields.showYear !== false,
        showSection: req.body.formFields.showSection !== false,
        showGender: req.body.formFields.showGender !== false,
        showResidenceType: req.body.formFields.showResidenceType !== false,
        showCollegeName: req.body.formFields.showCollegeName !== false
      } : {
        showDepartment: true,
        showYear: true,
        showSection: true,
        showGender: true,
        showResidenceType: true,
        showCollegeName: true
      }
    });

    await newEvent.save();
    return res.status(201).json({ success: true, message: 'Event created in DRAFT state', data: newEvent });
  } catch (error) {
    console.error('Create event error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to create event' });
  }
};

// ── UPDATE EVENT SETTINGS ───────────────────────────────────────────────────
const EDITABLE_FIELDS = [
  'eventName', 'tagline', 'eventDescription', 'eventDate', 'startTime', 'endTime',
  'venue', 'venueAddress', 'registrationLimit', 'feePerMember', 'registrationMode', 'minTeamSize',
  'maxTeamSize', 'upiId', 'instructions', 'contactEmail', 'contactPhone', 'formFields'
];

exports.updateSettings = async (req, res) => {
  try {
    const { eventId } = req.query;
    const targetId = eventId || req.body.eventId;

    if (!targetId) {
      return res.status(400).json({ success: false, message: 'Event ID is required to update settings' });
    }

    const event = await EventSettings.findById(targetId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Cannot edit an ended event. Ended events are read-only.' });
    }

    for (const field of EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    }

    if (req.body.registrationLimit !== undefined) {
      const regLimitNum = Number(req.body.registrationLimit);
      if (!Number.isInteger(regLimitNum) || regLimitNum < 1) {
        return res.status(400).json({ success: false, message: 'Capacity limit must be a positive natural number (1 or greater)' });
      }
      event.registrationLimit = regLimitNum;
    }

    // Normalize registrationMode and team sizes
    if (event.registrationMode === 'SOLO') {
      event.minTeamSize = 1;
      event.maxTeamSize = 1;
    } else if (event.registrationMode === 'TEAM') {
      if (event.minTeamSize < 2) event.minTeamSize = 2;
      if (event.maxTeamSize < event.minTeamSize) event.maxTeamSize = event.minTeamSize;
    }

    await event.save();
    return res.json({ success: true, message: 'Event settings updated', data: event });
  } catch (error) {
    console.error('Update settings error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update settings' });
  }
};

// ── ACTIVATE EVENT ──────────────────────────────────────────────────────────
exports.activateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventSettings.findById(id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(400).json({ success: false, message: 'Cannot activate an ended event.' });
    }

    if (!event.eventName || !event.registrationLimit) {
      return res.status(400).json({ success: false, message: 'Event configuration is incomplete. Required: Name and Registration Limit.' });
    }

    event.status = 'ACTIVE';
    event.registrationStatus = event.registeredCount >= event.registrationLimit ? 'CLOSED' : 'OPEN';
    await event.save();

    return res.json({ success: true, message: `${event.eventName} is now ACTIVE and open for registration`, data: event });
  } catch (error) {
    console.error('Activate event error:', error);
    return res.status(500).json({ success: false, message: 'Failed to activate event' });
  }
};

// ── CLOSE REGISTRATION ──────────────────────────────────────────────────────
exports.closeRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventSettings.findById(id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Event is ended and read-only.' });
    }

    event.registrationStatus = 'CLOSED';
    await event.save();

    return res.json({ success: true, message: 'Registration manually CLOSED for this event', data: event });
  } catch (error) {
    console.error('Close registration error:', error);
    return res.status(500).json({ success: false, message: 'Failed to close registration' });
  }
};

// ── REOPEN REGISTRATION ─────────────────────────────────────────────────────
exports.reopenRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventSettings.findById(id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Event is ended and read-only.' });
    }

    if (event.registeredCount >= event.registrationLimit) {
      return res.status(400).json({ success: false, message: 'Cannot reopen registration: Capacity limit reached. Increase limit first.' });
    }

    event.registrationStatus = 'OPEN';
    await event.save();

    return res.json({ success: true, message: 'Registration REOPENED for this event', data: event });
  } catch (error) {
    console.error('Reopen registration error:', error);
    return res.status(500).json({ success: false, message: 'Failed to reopen registration' });
  }
};

// ── END EVENT ───────────────────────────────────────────────────────────────
exports.endEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventSettings.findById(id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(400).json({ success: false, message: 'Event is already ended' });
    }

    event.status = 'ENDED';
    event.registrationStatus = 'CLOSED';
    event.endedAt = new Date();

    await event.save();
    return res.json({ success: true, message: 'Event ended and moved to read-only Event History', data: event });
  } catch (error) {
    console.error('End event error:', error);
    return res.status(500).json({ success: false, message: 'Failed to end event' });
  }
};

// ── MEDIA & WHATSAPP HANDLERS ────────────────────────────────────────────────
exports.uploadQrCode = async (req, res) => {
  try {
    const { eventId } = req.query;
    if (!eventId) {
      return res.status(400).json({ success: false, message: 'Event ID is required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'QR code image is required' });
    }

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Event is ended and read-only.' });
    }

    if (event.qrCode?.publicId) {
      await cloudinary.uploader.destroy(event.qrCode.publicId).catch(() => {});
    }

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'event-qr-code');
    event.qrCode = { url: uploadResult.secure_url, publicId: uploadResult.public_id };
    await event.save();

    return res.json({ success: true, message: 'QR code uploaded', data: event.qrCode });
  } catch (error) {
    console.error('QR upload error:', error);
    return res.status(500).json({ success: false, message: 'Failed to upload QR code' });
  }
};

exports.deleteQrCode = async (req, res) => {
  try {
    const { eventId } = req.query;
    if (!eventId) {
      return res.status(400).json({ success: false, message: 'Event ID is required' });
    }

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Event is ended and read-only.' });
    }

    if (event.qrCode?.publicId) {
      await cloudinary.uploader.destroy(event.qrCode.publicId).catch(() => {});
    }

    event.qrCode = { url: undefined, publicId: undefined };
    await event.save();

    return res.json({ success: true, message: 'QR code removed' });
  } catch (error) {
    console.error('QR delete error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete QR code' });
  }
};

exports.addWhatsappGroup = async (req, res) => {
  try {
    const { eventId } = req.query;
    const { name, url, active = true, order = 0 } = req.body;
    if (!eventId || !name || !url) {
      return res.status(400).json({ success: false, message: 'Event ID, Group Name and URL are required' });
    }

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Event is ended and read-only.' });
    }

    event.whatsappGroups.push({ name, url, active, order });
    await event.save();

    return res.status(201).json({ success: true, message: 'WhatsApp group added', data: event.whatsappGroups });
  } catch (error) {
    console.error('Add WhatsApp group error:', error);
    return res.status(500).json({ success: false, message: 'Failed to add WhatsApp group' });
  }
};

exports.updateWhatsappGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { eventId } = req.query;
    if (!eventId) {
      return res.status(400).json({ success: false, message: 'Event ID is required' });
    }

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Event is ended and read-only.' });
    }

    const group = event.whatsappGroups.id(id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'WhatsApp group not found' });
    }

    const { name, url, active, order } = req.body;
    if (name !== undefined) group.name = name;
    if (url !== undefined) group.url = url;
    if (active !== undefined) group.active = active;
    if (order !== undefined) group.order = order;

    await event.save();
    return res.json({ success: true, message: 'WhatsApp group updated', data: event.whatsappGroups });
  } catch (error) {
    console.error('Update WhatsApp group error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update WhatsApp group' });
  }
};

exports.deleteWhatsappGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { eventId } = req.query;
    if (!eventId) {
      return res.status(400).json({ success: false, message: 'Event ID is required' });
    }

    const event = await EventSettings.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'ENDED') {
      return res.status(403).json({ success: false, message: 'Event is ended and read-only.' });
    }

    event.whatsappGroups.pull(id);
    await event.save();

    return res.json({ success: true, message: 'WhatsApp group removed', data: event.whatsappGroups });
  } catch (error) {
    console.error('Delete WhatsApp group error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete WhatsApp group' });
  }
};
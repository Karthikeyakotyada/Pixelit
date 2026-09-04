const EventSettings = require('../models/EventSettings');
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

exports.getSettings = async (req, res) => {
  try {
    const settings = await EventSettings.findOne();
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }
    return res.json({ success: true, data: settings });
  } catch (error) {
    console.error('Get settings error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

// registeredCount is deliberately NOT in this list — it's managed only
// by the atomic reservation logic in the registration API, never by
// direct admin edit, or the crash-prevention counter loses integrity.
const EDITABLE_FIELDS = [
  'eventName', 'eventDescription', 'registrationOpen',
  'registrationLimit', 'feePerMember', 'minTeamSize', 'maxTeamSize', 'upiId'
];

exports.updateSettings = async (req, res) => {
  try {
    const updates = {};
    for (const field of EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const settings = await EventSettings.findOneAndUpdate({}, updates, { new: true, runValidators: true });
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }

    return res.json({ success: true, message: 'Settings updated', data: settings });
  } catch (error) {
    console.error('Update settings error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.uploadQrCode = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'QR code image is required' });
    }

    const settings = await EventSettings.findOne();
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }

    // Delete the old QR from Cloudinary first, so replacing it doesn't
    // silently pile up unused images in your account.
    if (settings.qrCode?.publicId) {
      await cloudinary.uploader.destroy(settings.qrCode.publicId).catch(() => {});
    }

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'event-qr-code');
    settings.qrCode = { url: uploadResult.secure_url, publicId: uploadResult.public_id };
    await settings.save();

    return res.json({ success: true, message: 'QR code uploaded', data: settings.qrCode });
  } catch (error) {
    console.error('QR upload error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.deleteQrCode = async (req, res) => {
  try {
    const settings = await EventSettings.findOne();
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }

    if (settings.qrCode?.publicId) {
      await cloudinary.uploader.destroy(settings.qrCode.publicId).catch(() => {});
    }

    settings.qrCode = { url: undefined, publicId: undefined };
    await settings.save();

    return res.json({ success: true, message: 'QR code removed' });
  } catch (error) {
    console.error('QR delete error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.addWhatsappGroup = async (req, res) => {
  try {
    const { name, url, active = true, order = 0 } = req.body;
    if (!name || !url) {
      return res.status(400).json({ success: false, message: 'Group name and URL are required' });
    }

    const settings = await EventSettings.findOneAndUpdate(
      {},
      { $push: { whatsappGroups: { name, url, active, order } } },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }

    return res.status(201).json({ success: true, message: 'WhatsApp group added', data: settings.whatsappGroups });
  } catch (error) {
    console.error('Add WhatsApp group error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.updateWhatsappGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const settings = await EventSettings.findOne();
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }

    const group = settings.whatsappGroups.id(id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'WhatsApp group not found' });
    }

    const { name, url, active, order } = req.body;
    if (name !== undefined) group.name = name;
    if (url !== undefined) group.url = url;
    if (active !== undefined) group.active = active;
    if (order !== undefined) group.order = order;

    await settings.save();
    return res.json({ success: true, message: 'WhatsApp group updated', data: settings.whatsappGroups });
  } catch (error) {
    console.error('Update WhatsApp group error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};

exports.deleteWhatsappGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const settings = await EventSettings.findOneAndUpdate(
      {},
      { $pull: { whatsappGroups: { _id: id } } },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }

    return res.json({ success: true, message: 'WhatsApp group removed', data: settings.whatsappGroups });
  } catch (error) {
    console.error('Delete WhatsApp group error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};
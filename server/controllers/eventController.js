const EventSettings = require('../models/EventSettings');

exports.getPublicSettings = async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const settings = await EventSettings.findOne().select(
      'eventName eventDescription registrationOpen registrationLimit registeredCount feePerMember minTeamSize maxTeamSize upiId qrCode whatsappGroups'
    );
    if (!settings) {
      return res.status(404).json({ success: false, message: 'Event settings not configured' });
    }
    return res.json({ success: true, data: settings });
  } catch (error) {
    console.error('Settings fetch error:', error);
    return res.status(500).json({ success: false, message: 'Something went wrong' });
  }
};
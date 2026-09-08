const EventSettings = require('../models/EventSettings');

let publicEventsCache = null;
let publicEventsCacheExpiry = 0;

exports.clearPublicEventsCache = () => {
  publicEventsCache = null;
  publicEventsCacheExpiry = 0;
};

exports.getPublicEvents = async (req, res) => {
  try {
    const now = Date.now();
    if (publicEventsCache && now < publicEventsCacheExpiry) {
      res.set('Cache-Control', 'public, max-age=5');
      return res.json({ success: true, data: publicEventsCache });
    }

    const events = await EventSettings.find({ status: 'ACTIVE' }).select(
      'eventName tagline eventDescription eventDate startTime endTime venue venueAddress registrationStatus registrationLimit registeredCount feePerMember registrationMode minTeamSize maxTeamSize upiId qrCode whatsappGroups status bannerImage instructions contactEmail contactPhone'
    ).sort({ createdAt: -1 }).lean();

    publicEventsCache = events;
    publicEventsCacheExpiry = now + 5000; // 5 seconds TTL

    res.set('Cache-Control', 'public, max-age=5');
    return res.json({ success: true, data: events });
  } catch (error) {
    console.error('Public events fetch error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch public events' });
  }
};

exports.getPublicEventById = async (req, res) => {
  try {
    const { id } = req.params;
    res.set('Cache-Control', 'public, max-age=5');

    const event = await EventSettings.findById(id).select(
      'eventName tagline eventDescription eventDate startTime endTime venue venueAddress registrationStatus registrationLimit registeredCount feePerMember registrationMode minTeamSize maxTeamSize upiId qrCode whatsappGroups status bannerImage instructions contactEmail contactPhone'
    ).lean();

    if (!event || event.status === 'DRAFT') {
      return res.status(404).json({ success: false, message: 'Event not found or not currently available' });
    }

    return res.json({ success: true, data: event });
  } catch (error) {
    console.error('Public event fetch error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch event details' });
  }
};
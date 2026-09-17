const mongoose = require('mongoose');

const whatsappGroupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
});

const eventSettingsSchema = new mongoose.Schema({
  eventName: {
    type: String,
    required: true,
    trim: true
  },
  tagline: {
    type: String,
    trim: true,
    default: ''
  },
  eventDescription: {
    type: String,
    trim: true,
    default: ''
  },
  eventDate: {
    type: String,
    trim: true,
    default: ''
  },
  startTime: {
    type: String,
    trim: true,
    default: ''
  },
  endTime: {
    type: String,
    trim: true,
    default: ''
  },
  venue: {
    type: String,
    trim: true,
    default: ''
  },
  venueAddress: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['DRAFT', 'ACTIVE', 'ENDED'],
    default: 'DRAFT',
    index: true
  },
  registrationStatus: {
    type: String,
    enum: ['OPEN', 'CLOSED'],
    default: 'CLOSED',
    index: true
  },
  registrationLimit: {
    type: Number,
    required: true,
    default: 150,
    validate: {
      validator: function(v) {
        return Number.isInteger(v) && v >= 1;
      },
      message: 'Capacity limit must be a positive natural number (1 or greater).'
    }
  },
  registeredCount: {
    type: Number,
    default: 0
  },
  registrationMode: {
    type: String,
    enum: ['SOLO', 'TEAM'],
    default: 'SOLO',
    index: true
  },
  feePerMember: {
    type: Number,
    required: true,
    default: 200
  },
  minTeamSize: {
    type: Number,
    default: 1
  },
  maxTeamSize: {
    type: Number,
    default: 1
  },
  upiId: {
    type: String,
    trim: true,
    default: ''
  },
  qrCode: {
    url: { type: String },
    publicId: { type: String }
  },
  whatsappGroups: [whatsappGroupSchema],
  bannerImage: {
    url: { type: String },
    publicId: { type: String }
  },
  instructions: {
    type: String,
    trim: true,
    default: ''
  },
  contactEmail: {
    type: String,
    trim: true,
    default: ''
  },
  contactPhone: {
    type: String,
    trim: true,
    default: ''
  },
  endedAt: {
    type: Date
  },
  formFields: {
    showDepartment: { type: Boolean, default: true },
    showYear: { type: Boolean, default: true },
    showSection: { type: Boolean, default: true },
    showGender: { type: Boolean, default: true },
    showResidenceType: { type: Boolean, default: true },
    showCollegeName: { type: Boolean, default: true }
  }
}, { timestamps: true, collection: 'event_settings' });

module.exports = mongoose.model('EventSettings', eventSettingsSchema);
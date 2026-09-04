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
    eventDescription: {
        type: String,
        trim: true
    },
    registrationOpen: {
        type: Boolean,
        default: true
    },
    registrationLimit: {
        type: Number,
        required: true
    },
    registeredCount: {
        type: Number,
        default: 0
    },
    feePerMember: {
        type: Number,
        required: true,
        default: 350
    },
    minTeamSize: {
        type: Number,
        default: 1
    },
    maxTeamSize: {
        type: Number,
        default: 5
    },
    upiId: {
        type: String,
        trim: true
    },
    qrCode: {
        url: { type: String },
        publicId: { type: String }
    },
    whatsappGroups: [whatsappGroupSchema]
}, { timestamps: true });

module.exports = mongoose.model('EventSettings', eventSettingsSchema);
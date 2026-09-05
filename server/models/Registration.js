const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Member name is required'],
        trim: true
    },
    registerNumber: {
        type: String,
        required: [true, 'Register number is required'],
        trim: true,
        uppercase: true
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        trim: true
    },
    section: {
        type: String,
        trim: true
    },
    year: {
        type: String,
        required: [true, 'Year is required']
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: [true, 'Gender is required']
    }
}, { _id: false });

const registrationSchema = new mongoose.Schema({
    registrationId: {
        type: String,
        required: true,
        unique: true
    },
    teamName: {
        type: String,
        required: [true, 'Team name is required'],
        trim: true,
        unique: true
    },
    leaderName: {
        type: String,
        required: [true, 'Leader name is required'],
        trim: true
    },
    leaderEmail: {
        type: String,
        required: [true, 'Leader email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    leaderPhone: {
        type: String,
        required: [true, 'Leader phone is required'],
        trim: true
    },
    members: {
        type: [teamMemberSchema],
        validate: {
            validator: function (members) {
                return members.length >= 1 && members.length <= 5;
            },
            message: 'A team must have between 1 and 5 members'
        }
    },
    transactionId: {
        type: String,
        required: [true, 'Transaction ID is required'],
        unique: true,
        trim: true
    },
    paymentScreenshot: {
        url: { type: String, required: true },
        publicId: { type: String, required: true }
    },
    amountPaid: {
        type: Number,
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending'
    },
    rejectionReason: {
        type: String,
        trim: true
    },
    registeredAt: {
        type: Date,
        default: Date.now
    },
    verifiedAt: {
        type: Date
    }
}, { timestamps: true, collection: 'registrations', strict: false });

registrationSchema.index({ 'members.registerNumber': 1 }, { unique: true });
registrationSchema.index({ paymentStatus: 1 });
registrationSchema.index({ registeredAt: -1 });

module.exports = mongoose.model('Registration', registrationSchema);
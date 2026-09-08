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
    uppercase: true,
    validate: {
      validator: function(v) {
        return /^\d{11}$/.test(v);
      },
      message: 'Member register number must be exactly 11 digits'
    }
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  section: {
    type: String,
    trim: true,
    default: ''
  },
  year: {
    type: String,
    required: [true, 'Year is required']
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', 'Prefer Not to Say', 'Not Specified'],
    default: 'Other'
  },
  residenceType: {
    type: String,
    enum: ['Day Scholar', 'Hosteller', 'Other'],
    default: 'Day Scholar'
  },
  hostelName: {
    type: String,
    trim: true,
    default: ''
  },
  roomNumber: {
    type: String,
    trim: true,
    default: ''
  }
}, { _id: false });

const paymentHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['PENDING', 'VERIFIED', 'REJECTED'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  rejectionReason: {
    type: String,
    trim: true,
    default: ''
  },
  actionBy: {
    type: String,
    default: 'system'
  }
}, { _id: false });

const paymentSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: [true, 'Transaction ID is required'],
    trim: true
  },
  amountPaid: {
    type: Number,
    required: true,
    default: 0
  },
  paymentScreenshot: {
    url: { type: String, required: true },
    publicId: { type: String, required: true }
  },
  status: {
    type: String,
    enum: ['PENDING', 'VERIFIED', 'REJECTED'],
    default: 'PENDING',
    index: true
  },
  rejectionReason: {
    type: String,
    trim: true,
    default: ''
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  verifiedAt: {
    type: Date
  },
  history: [paymentHistorySchema]
}, { _id: false });

const registrationSchema = new mongoose.Schema({
  registrationId: {
    type: String,
    trim: true,
    sparse: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EventSettings',
    required: true,
    index: true
  },
  registrationMode: {
    type: String,
    enum: ['SOLO', 'TEAM'],
    default: 'SOLO'
  },
  teamSize: {
    type: Number,
    required: true,
    default: 1
  },
  teamName: {
    type: String,
    trim: true,
    default: ''
  },
  leaderName: {
    type: String,
    required: [true, 'Leader name is required'],
    trim: true
  },
  registerNumber: {
    type: String,
    required: [true, 'Register number is required'],
    trim: true,
    uppercase: true,
    index: true,
    validate: {
      validator: function(v) {
        return /^\d{11}$/.test(v);
      },
      message: 'Register number must be exactly 11 digits'
    }
  },
  leaderEmail: {
    type: String,
    required: [true, 'Leader email is required'],
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^[a-zA-Z0-9._%+-]+@klu\.ac\.in$/i.test(v);
      },
      message: 'Leader email must end with @klu.ac.in (e.g. 21000301234@klu.ac.in)'
    }
  },
  leaderPhone: {
    type: String,
    required: [true, 'Leader phone is required'],
    trim: true,
    validate: {
      validator: function(v) {
        return /^\d{10}$/.test(v);
      },
      message: 'Leader phone number must be exactly 10 digits'
    }
  },
  department: {
    type: String,
    trim: true,
    default: ''
  },
  section: {
    type: String,
    trim: true,
    default: ''
  },
  year: {
    type: String,
    trim: true,
    default: ''
  },
  gender: {
    type: String,
    default: 'Other'
  },
  residenceType: {
    type: String,
    default: 'Day Scholar'
  },
  hostelName: {
    type: String,
    trim: true,
    default: ''
  },
  roomNumber: {
    type: String,
    trim: true,
    default: ''
  },
  members: {
    type: [teamMemberSchema],
    default: []
  },
  payment: {
    type: paymentSchema,
    required: true
  },
  registeredAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, { timestamps: true, collection: 'registrations', toObject: { virtuals: true }, toJSON: { virtuals: true } });

registrationSchema.virtual('fullName').get(function() {
  return this.leaderName;
});
registrationSchema.virtual('email').get(function() {
  return this.leaderEmail;
});
registrationSchema.virtual('phone').get(function() {
  return this.leaderPhone;
});
registrationSchema.virtual('paymentStatus').get(function() {
  return this.payment?.status;
});
registrationSchema.virtual('amountPaid').get(function() {
  return this.payment?.amountPaid;
});
registrationSchema.virtual('transactionId').get(function() {
  return this.payment?.transactionId;
});
registrationSchema.virtual('paymentScreenshot').get(function() {
  return this.payment?.paymentScreenshot?.url;
});
registrationSchema.virtual('rejectionReason').get(function() {
  return this.payment?.rejectionReason;
});

registrationSchema.index({ 'members.registerNumber': 1 });
registrationSchema.index({ eventId: 1, registerNumber: 1 }, { unique: true });
registrationSchema.index({ eventId: 1, 'payment.transactionId': 1 }, { unique: true, sparse: true });
registrationSchema.index({ eventId: 1, leaderEmail: 1 }, { unique: true, sparse: true });
registrationSchema.index({ eventId: 1, 'members.registerNumber': 1 }, { sparse: true });
registrationSchema.index({ eventId: 1, registeredAt: -1 });

module.exports = mongoose.model('Registration', registrationSchema);
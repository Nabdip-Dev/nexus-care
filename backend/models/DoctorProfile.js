const mongoose = require('mongoose');

const doctorProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  specialization: {
    type: String,
    required: true
  },
  qualifications: [{
    degree: String,
    institution: String,
    year: Number
  }],
  experience: {
    type: Number,
    required: true
  },
  consultationFee: {
    type: Number,
    required: true
  },
  availableSlots: [{
    day: String,
    startTime: String,
    endTime: String,
    slotDuration: Number
  }],
  isApproved: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    default: 0
  },
  totalPatients: {
    type: Number,
    default: 0
  },
  bio: String,
  clinicAddress: String,
  languages: [String]
}, {
  timestamps: true
});

doctorProfileSchema.index({ specialization: 1 });
doctorProfileSchema.index({ isApproved: 1 });
doctorProfileSchema.index({ 'availableSlots.day': 1 });

module.exports = mongoose.model('DoctorProfile', doctorProfileSchema);
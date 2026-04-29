const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['blood', 'xray', 'mri', 'ct', 'urine', 'other'],
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  filePublicId: String,
  reportDate: Date,
  values: [{
    parameter: String,
    value: String,
    normalRange: String,
    isAbnormal: Boolean
  }],
  summary: String,
  isAbnormal: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

reportSchema.index({ patientId: 1 });
reportSchema.index({ type: 1 });
reportSchema.index({ isAbnormal: 1 });

module.exports = mongoose.model('Report', reportSchema);
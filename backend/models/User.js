const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['Civilian', 'Volunteer', 'GovBody', 'Admin'],
    default: 'Civilian'
  },
  // Volunteer specific fields
  isAvailable: { type: Boolean, default: false },
  serviceArea: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
  },
  fcmToken: { type: String },
  certification: {
    appliedDate: { type: Date },
    approvalDate: { type: Date },
    isApproved: { type: Boolean, default: false },
    certificateId: { type: String }
  }
}, { timestamps: true });

// 2dsphere index for geospatial queries
userSchema.index({ serviceArea: '2dsphere' });

module.exports = mongoose.model('User', userSchema);

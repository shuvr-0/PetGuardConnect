const mongoose = require('mongoose');

const petReportSchema = new mongoose.Schema({
  reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  petCoordinates: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  animalDetails: {
    type: { type: String },
    condition: { type: String },
    description: { type: String }
  },
  photos: [{ type: String }],
  status: {
    type: String,
    enum: ['Reported', 'Dispatched', 'Rescued', 'Adopted'],
    default: 'Reported'
  },
  assignedVolunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// 2dsphere index for geospatial queries
petReportSchema.index({ petCoordinates: '2dsphere' });

module.exports = mongoose.model('PetReport', petReportSchema);

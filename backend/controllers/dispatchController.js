const User = require('../models/User');
const PetReport = require('../models/PetReport');
const admin = require('../utils/firebaseAdmin');

exports.getNearbyVolunteers = async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const volunteers = await User.find({
      role: 'Volunteer',
      isAvailable: true,
      serviceArea: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)] // [longitude, latitude]
          },
          $maxDistance: 5000 // 5km radius
        }
      }
    }).select('-password');

    res.status(200).json(volunteers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching nearby volunteers', error: error.message });
  }
};

exports.assignVolunteer = async (req, res) => {
  try {
    const { reportId, volunteerId } = req.body;

    const volunteer = await User.findById(volunteerId);
    if (!volunteer) return res.status(404).json({ message: 'Volunteer not found' });

    const report = await PetReport.findByIdAndUpdate(
      reportId,
      { status: 'Dispatched', assignedVolunteer: volunteerId },
      { new: true }
    );

    if (volunteer.fcmToken) {
      await admin.messaging().send({
        token: volunteer.fcmToken,
        notification: {
          title: "EMERGENCY DISPATCH",
          body: "A pet needs rescue near your location."
        }
      }).catch(err => console.error("FCM Send Error:", err));
    }

    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ message: 'Error assigning volunteer', error: error.message });
  }
};

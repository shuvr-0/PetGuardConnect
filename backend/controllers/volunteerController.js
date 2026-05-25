const User = require('../models/User');

exports.updateStatus = async (req, res) => {
  try {
    const { isAvailable, lat, lng } = req.body;
    const updateData = { isAvailable };

    if (isAvailable && lat && lng) {
      updateData.serviceArea = {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)]
      };
    }

    const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-password');
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
};

exports.updateFcmToken = async (req, res) => {
  try {
    const { fcmToken } = req.body;
    await User.findByIdAndUpdate(req.user.id, { fcmToken });
    res.status(200).json({ message: 'Token updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating token', error: error.message });
  }
};

exports.getPendingVolunteers = async (req, res) => {
  try {
    const volunteers = await User.find({ role: 'Volunteer', 'certification.isApproved': { $ne: true } });
    res.status(200).json(volunteers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching volunteers', error: error.message });
  }
};

exports.approveVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user || user.role !== 'Volunteer') return res.status(404).json({ message: 'Volunteer not found' });

    user.certification = {
      appliedDate: user.certification?.appliedDate || new Date(),
      approvalDate: new Date(),
      isApproved: true,
      certificateId: `VOL-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    };

    await user.save();
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error approving volunteer', error: error.message });
  }
};

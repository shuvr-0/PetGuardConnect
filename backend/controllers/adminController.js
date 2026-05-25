const PetReport = require('../models/PetReport');
const User = require('../models/User');

exports.deleteReport = async (req, res) => {
  try {
    await PetReport.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting report', error: error.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user role', error: error.message });
  }
};

exports.approveAdoption = async (req, res) => {
  try {
    const report = await PetReport.findByIdAndUpdate(req.params.id, { status: 'Adopted' }, { new: true });
    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ message: 'Error approving adoption', error: error.message });
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const reports = await PetReport.find().sort({ createdAt: -1 });
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reports', error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

const PetReport = require('../models/PetReport');
const { uploadImageStream } = require('../utils/cloudinary');
const Pusher = require('pusher');

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID || 'dummy_app_id',
  key: process.env.PUSHER_KEY || 'dummy_key',
  secret: process.env.PUSHER_SECRET || 'dummy_secret',
  cluster: process.env.PUSHER_CLUSTER || 'mt1',
  useTLS: true
});

exports.createReport = async (req, res) => {
  try {
    const { type, condition, description, lat, lng } = req.body;
    let photoUrl = '';

    if (req.file) {
      const uploadResult = await uploadImageStream(req.file.buffer, 'emergency_reports');
      photoUrl = uploadResult.secure_url;
    }

    const newReport = new PetReport({
      // We assume civilian can report, maybe anonymously or logged in
      reporterId: req.user ? req.user.id : null,
      petCoordinates: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)] // GeoJSON expects [lng, lat]
      },
      animalDetails: {
        type,
        condition,
        description
      },
      photos: photoUrl ? [photoUrl] : []
    });

    await newReport.save();

    // Trigger Pusher event
    if (process.env.PUSHER_APP_ID) {
      pusher.trigger('rescue-channel', 'new-emergency', {
        reportId: newReport._id,
        coordinates: newReport.petCoordinates.coordinates,
        animalDetails: newReport.animalDetails
      }).catch(err => console.error('Pusher broadcast failed:', err));
    } else {
      console.warn('Pusher credentials missing. Skipping real-time broadcast.');
    }

    res.status(201).json(newReport);
  } catch (error) {
    res.status(500).json({ message: 'Error creating report', error: error.message });
  }
};

exports.getAdoptedReports = async (req, res) => {
  try {
    const reports = await PetReport.find({ status: 'Adopted' }).sort({ createdAt: -1 }).limit(10);
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reports', error: error.message });
  }
};

exports.getActiveReports = async (req, res) => {
  try {
    const reports = await PetReport.find({ status: 'Reported' }).sort({ createdAt: 1 });
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching active reports', error: error.message });
  }
};

exports.getAssignedReports = async (req, res) => {
  try {
    const reports = await PetReport.find({ assignedVolunteer: req.user.id, status: 'Dispatched' });
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assigned reports', error: error.message });
  }
};

exports.resolveReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    let photoUrl = '';

    if (req.file) {
      const uploadResult = await uploadImageStream(req.file.buffer, 'emergency_reports_resolved');
      photoUrl = uploadResult.secure_url;
    }

    const report = await PetReport.findById(id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    if (photoUrl) report.photos.push(photoUrl);
    report.status = 'Rescued';
    if (notes) {
      report.animalDetails.description += `\nRescue Notes: ${notes}`;
    }

    await report.save();
    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ message: 'Error resolving report', error: error.message });
  }
};

exports.getVolunteerStats = async (req, res) => {
  try {
    const count = await PetReport.countDocuments({ assignedVolunteer: req.user.id, status: { $in: ['Rescued', 'Adopted'] } });
    res.status(200).json({ totalRescues: count });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
};

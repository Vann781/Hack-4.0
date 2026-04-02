const Complaint = require('../models/Complaint');
const User      = require('../models/User');
const geocode   = require('../services/geocode.service');

exports.submitComplaint = async (req, res, next) => {
  try {
    const {
      title, description, type,
      location, latitude, longitude,
      municipalityName, stateName, countryName,
    } = req.body;

    const imageUrl = req.file ? req.file.path : req.body.imageUrl;

    const slaHours = parseInt(process.env.SLA_HOURS || 72);
    const slaDeadline = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    const complaint = await Complaint.create({
      title, description,
      type: type || 'other',
      location,
      coordinates: latitude && longitude
        ? { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)] }
        : undefined,
      municipalityName, stateName, countryName,
      imageUrl,
      reporterId: req.user.id,
      slaDeadline,
      timeline: [{
        status: 'Submitted',
        description: 'Complaint submitted by citizen.',
      }],
    });

    await User.findByIdAndUpdate(req.user.id, { $inc: { rewardPoints: 10 } });

    res.status(201).json({ success: true, complaintId: complaint.complaintId, _id: complaint._id });
  } catch (err) { next(err); }
};

exports.getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint
      .find({ reporterId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) { next(err); }
};

exports.trackComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint
      .findOne({ complaintId: req.params.complaintId })
      .select('-reporterId -__v');
    if (!complaint) return res.status(404).json({ message: 'Not found' });
    res.json(complaint);
  } catch (err) { next(err); }
};

exports.getLocalStats = async (req, res, next) => {
  try {
    let municipalityName = req.query.municipality;

    if (!municipalityName && req.query.lat && req.query.lng) {
      municipalityName = await geocode.getMunicipalityName(
        parseFloat(req.query.lat),
        parseFloat(req.query.lng)
      );
    }

    if (!municipalityName) {
      return res.status(400).json({ message: 'Provide municipality or lat/lng' });
    }

    const now  = new Date();
    const year = now.getFullYear();

    const monthly = await Complaint.aggregate([
      { $match: {
          municipalityName: { $regex: municipalityName, $options: 'i' },
          createdAt: { $gte: new Date(`${year}-01-01`) }
      }},
      { $group: {
          _id: { month: { $month: '$createdAt' }, status: '$status' },
          count: { $sum: 1 }
      }},
      { $sort: { '_id.month': 1 } }
    ]);

    const yearly = await Complaint.aggregate([
      { $match: {
          municipalityName: { $regex: municipalityName, $options: 'i' },
          createdAt: { $gte: new Date(`${year - 2}-01-01`) }
      }},
      { $group: {
          _id: { year: { $year: '$createdAt' }, status: '$status' },
          count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1 } }
    ]);

    const byCategory = await Complaint.aggregate([
      { $match: {
          municipalityName: { $regex: municipalityName, $options: 'i' }
      }},
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ municipalityName, monthly, yearly, byCategory });
  } catch (err) { next(err); }
};

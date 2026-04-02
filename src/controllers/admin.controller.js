const Complaint    = require('../models/Complaint');
const Official     = require('../models/Official');
const Municipality = require('../models/Municipality');
const bcrypt       = require('bcryptjs');

function scopeFilter(user) {
  if (user.role === 'municipality_admin')
    return { municipalityName: { $regex: user.municipalityName, $options: 'i' } };
  if (user.role === 'state_admin')
    return { stateName: { $regex: user.stateName, $options: 'i' } };
  return {};
}

exports.getComplaints = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;
    const filter = scopeFilter(req.user);
    if (status) filter.status = status;
    if (type)   filter.type   = type;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .select('-reporterId'),
      Complaint.countDocuments(filter),
    ]);

    res.json({ complaints, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.assignComplaint = async (req, res, next) => {
  try {
    const { officialId } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: officialId,
        status: 'inProgress',
        $push: { timeline: {
          status: 'Assigned',
          description: 'Assigned to field official by admin.',
        }}
      },
      { new: true }
    );
    res.json({ success: true, complaint });
  } catch (err) { next(err); }
};

exports.getOfficials = async (req, res, next) => {
  try {
    const filter = req.user.role === 'municipality_admin'
      ? { municipalityId: req.user.id }
      : { stateName: req.user.stateName };
    const officials = await Official.find(filter).select('-password');
    res.json(officials);
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const filter = scopeFilter(req.user);
    const [total, resolved, pending, escalated, byType] = await Promise.all([
      Complaint.countDocuments(filter),
      Complaint.countDocuments({ ...filter, status: 'resolved' }),
      Complaint.countDocuments({ ...filter, status: 'pending' }),
      Complaint.countDocuments({ ...filter, status: 'escalated' }),
      Complaint.aggregate([
        { $match: filter },
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
    ]);
    const avgResolutionMs = await Complaint.aggregate([
      { $match: { ...filter, status: 'resolved', resolvedAt: { $exists: true } } },
      { $group: { _id: null, avg: { $avg: { $subtract: ['$resolvedAt','$createdAt'] } } } }
    ]);
    const avgDays = avgResolutionMs[0]
      ? (avgResolutionMs[0].avg / (1000*60*60*24)).toFixed(1)
      : null;
    res.json({ total, resolved, pending, escalated, byType, avgResolutionDays: avgDays });
  } catch (err) { next(err); }
};

exports.getHeatmap = async (req, res, next) => {
  try {
    const points = await Complaint.find(
      { stateName: { $regex: req.user.stateName, $options: 'i' },
        'coordinates.coordinates': { $exists: true } }
    ).select('coordinates status type -_id');
    res.json(points);
  } catch (err) { next(err); }
};

exports.createOfficial = async (req, res, next) => {
  try {
    const { name, email, password, department } = req.body;
    const exists = await Official.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });
    const official = await Official.create({
      name, email, password, department,
      municipalityId: req.user.id,
      stateName: req.user.stateName,
    });
    res.status(201).json({ success: true, officialId: official._id });
  } catch (err) { next(err); }
};

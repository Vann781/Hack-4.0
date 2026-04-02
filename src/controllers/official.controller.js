const Complaint = require('../models/Complaint');

exports.getAssignedComplaints = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { assignedTo: req.user.id };
    if (status) query.status = status;

    const complaints = await Complaint
      .find(query)
      .sort({ slaDeadline: 1 })
      .select('-reporterId');

    res.json(complaints);
  } catch (err) { next(err); }
};

exports.resolveComplaint = async (req, res, next) => {
  try {
    const proofUrl = req.file ? req.file.path : req.body.proofUrl;

    const complaint = await Complaint.findOne({
      _id: req.params.id,
      assignedTo: req.user.id,
    });
    if (!complaint) return res.status(404).json({ message: 'Not found or not assigned to you' });

    complaint.status     = 'resolved';
    complaint.proofUrl   = proofUrl;
    complaint.resolvedAt = new Date();
    complaint.timeline.push({
      status:      'Resolved',
      description: req.body.note || 'Issue resolved by field official.',
    });
    await complaint.save();

    res.json({ success: true, complaintId: complaint.complaintId });
  } catch (err) { next(err); }
};

exports.rejectComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      assignedTo: req.user.id,
    });
    if (!complaint) return res.status(404).json({ message: 'Not found' });

    complaint.status = 'rejected';
    complaint.timeline.push({
      status:      'Rejected',
      description: req.body.reason || 'Rejected by official.',
    });
    await complaint.save();
    res.json({ success: true });
  } catch (err) { next(err); }
};

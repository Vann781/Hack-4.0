const cron = require('node-cron');
const Complaint = require('../models/Complaint');

async function escalateOverdue() {
  try {
    const overdueComplaints = await Complaint.find({
      slaDeadline: { $lt: new Date() },
      status:      { $in: ['pending', 'inProgress'] },
      escalationLevel: { $lt: 2 },
    });

    for (const c of overdueComplaints) {
      c.escalationLevel += 1;
      c.status = 'escalated';
      c.slaDeadline = new Date(Date.now() + 48 * 60 * 60 * 1000);
      c.timeline.push({
        status:      'Escalated',
        description: `SLA breached. Auto-escalated to level ${c.escalationLevel}.`,
      });
      await c.save();
    }

    if (overdueComplaints.length > 0)
      console.log(`[Cron] Escalated ${overdueComplaints.length} complaints`);
  } catch (err) {
    console.error('[Cron] Escalation error:', err.message);
  }
}

exports.startEscalationJob = () => {
  cron.schedule('*/30 * * * *', escalateOverdue);
  console.log('Escalation cron started');
};

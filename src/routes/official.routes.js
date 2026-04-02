const router     = require('express').Router();
const auth       = require('../middleware/auth');
const roleGuard  = require('../middleware/roleGuard');
const ctrl       = require('../controllers/official.controller');
const { upload } = require('../services/upload.service');

const official = [auth, roleGuard('field_official')];

router.get('/complaints',              official, ctrl.getAssignedComplaints);
router.patch('/complaints/:id/resolve', official, upload.single('proof'), ctrl.resolveComplaint);
router.patch('/complaints/:id/reject', official, ctrl.rejectComplaint);

module.exports = router;

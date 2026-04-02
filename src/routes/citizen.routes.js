const router      = require('express').Router();
const auth        = require('../middleware/auth');
const roleGuard   = require('../middleware/roleGuard');
const ctrl        = require('../controllers/citizen.controller');
const { upload }  = require('../services/upload.service');

const citizen = [auth, roleGuard('citizen')];

router.post('/complaints', citizen, upload.single('image'), ctrl.submitComplaint);
router.get('/complaints',  citizen, ctrl.getMyComplaints);
router.get('/complaints/track/:complaintId', ctrl.trackComplaint);
router.get('/stats', citizen, ctrl.getLocalStats);

module.exports = router;

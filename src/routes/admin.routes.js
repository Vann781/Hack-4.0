const router    = require('express').Router();
const auth      = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const ctrl      = require('../controllers/admin.controller');

const adminRoles = ['municipality_admin', 'state_admin'];
const admin = [auth, roleGuard(...adminRoles)];

router.get('/complaints',              admin, ctrl.getComplaints);
router.patch('/complaints/:id/assign', admin, ctrl.assignComplaint);
router.get('/officials',               admin, ctrl.getOfficials);
router.get('/stats',                   admin, ctrl.getStats);
router.get('/heatmap',                 auth, roleGuard('state_admin'), ctrl.getHeatmap);
router.post('/officials',              admin, ctrl.createOfficial);

module.exports = router;

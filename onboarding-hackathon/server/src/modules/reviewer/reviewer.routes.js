const router = require('express').Router();
const requireAuth = require('../../middleware/auth');
const requireRole = require('../../middleware/requireRole');
const validate = require('../../middleware/validate');
const { ROLES } = require('../../constants/status');
const controller = require('./reviewer.controller');
const { idRule, listRules, decisionRules } = require('./reviewer.validators');

router.use(requireAuth, requireRole(ROLES.REVIEWER));

router.get('/applications', listRules, validate, controller.list);
router.get('/applications/:id', idRule, validate, controller.getDetail);
router.post('/applications/:id/decision', decisionRules, validate, controller.decide);

module.exports = router;

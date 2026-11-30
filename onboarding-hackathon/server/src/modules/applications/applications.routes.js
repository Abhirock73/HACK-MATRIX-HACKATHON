const router = require('express').Router();
const requireAuth = require('../../middleware/auth');
const requireRole = require('../../middleware/requireRole');
const validate = require('../../middleware/validate');
const { ROLES } = require('../../constants/status');
const controller = require('./applications.controller');
const { uploadSingle } = require('./upload');
const { formRules, idRule, documentRules } = require('./applications.validators');

// Every route here is for logged-in customers only.
router.use(requireAuth, requireRole(ROLES.CUSTOMER));

router.post('/', formRules, validate, controller.create);
router.get('/me', controller.listMine);
router.patch('/:id', idRule, formRules, validate, controller.update);
// Multer must run first so req.body.type exists for validation.
router.post('/:id/documents', uploadSingle, documentRules, validate, controller.uploadDocument);
router.post('/:id/submit', idRule, validate, controller.submit);

module.exports = router;

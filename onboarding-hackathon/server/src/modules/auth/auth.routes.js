const router = require('express').Router();
const validate = require('../../middleware/validate');
const { authLimiter } = require('../../middleware/rateLimit');
const controller = require('./auth.controller');
const { registerRules, loginRules } = require('./auth.validators');

router.use(authLimiter);
router.post('/register', registerRules, validate, controller.register);
router.post('/login', loginRules, validate, controller.login);

module.exports = router;

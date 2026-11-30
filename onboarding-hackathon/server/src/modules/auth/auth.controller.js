const asyncHandler = require('../../utils/asyncHandler');
const authService = require('./auth.service');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const data = await authService.register({ name, email, password });
  res.status(201).json({ success: true, data });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const data = await authService.login({ email, password });
  res.json({ success: true, data });
});

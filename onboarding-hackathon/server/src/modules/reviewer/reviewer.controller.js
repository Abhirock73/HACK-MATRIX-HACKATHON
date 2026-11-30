const asyncHandler = require('../../utils/asyncHandler');
const service = require('./reviewer.service');

exports.list = asyncHandler(async (req, res) => {
  const applications = await service.list({ status: req.query.status });
  res.json({ success: true, data: { applications } });
});

exports.getDetail = asyncHandler(async (req, res) => {
  const application = await service.getDetail(req.params.id);
  res.json({ success: true, data: { application } });
});

exports.decide = asyncHandler(async (req, res) => {
  const { decision, note } = req.body;
  const application = await service.decide(req.params.id, req.user.id, { decision, note });
  res.json({ success: true, data: { application } });
});

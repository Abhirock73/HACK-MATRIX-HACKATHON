const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const service = require('./applications.service');
const { extractText } = require('./upload');

exports.create = asyncHandler(async (req, res) => {
  const application = await service.create(req.user.id, req.body);
  res.status(201).json({ success: true, data: { application } });
});

exports.listMine = asyncHandler(async (req, res) => {
  const applications = await service.listMine(req.user.id);
  res.json({ success: true, data: { applications } });
});

exports.update = asyncHandler(async (req, res) => {
  const application = await service.update(req.params.id, req.user.id, req.body);
  res.json({ success: true, data: { application } });
});

exports.uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('file: is required', 400, 'VALIDATION_ERROR');
  const text = await extractText(req.file);
  const application = await service.addDocument(req.params.id, req.user.id, {
    type: req.body.type,
    fileName: req.file.originalname,
    text,
  });
  res.json({ success: true, data: { application } });
});

exports.submit = asyncHandler(async (req, res) => {
  const application = await service.submit(req.params.id, req.user.id);
  res.json({ success: true, data: { application } });
});

// File upload: kept in memory (never written to disk), max 2 MB, .txt or .pdf only.
// We extract the text and throw the file away. Scanned/image PDFs are not supported (no OCR).
const path = require('path');
const multer = require('multer');
const { PDFParse } = require('pdf-parse');
const AppError = require('../../utils/AppError');

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_TEXT_CHARS = 20000;
const ALLOWED_EXT = ['.txt', '.pdf'];

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return cb(new AppError('Only .txt or .pdf files are allowed', 400, 'VALIDATION_ERROR'));
    }
    return cb(null, true);
  },
}).single('file');

// Wraps multer so its errors use our standard error format.
function uploadSingle(req, res, next) {
  multerUpload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof AppError) return next(err);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('File is too large (max 2 MB)', 400, 'VALIDATION_ERROR'));
    }
    return next(new AppError('Could not upload file', 400, 'VALIDATION_ERROR'));
  });
}

async function extractText(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  let text = '';

  if (ext === '.txt') {
    text = file.buffer.toString('utf8');
  } else {
    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      // Remove the "-- 1 of 2 --" page markers the library adds.
      text = (result.text || '').replace(/^-- \d+ of \d+ --$/gm, '');
    } catch (err) {
      throw new AppError('Could not read this PDF. Please upload a text-based PDF or a .txt file.', 400, 'VALIDATION_ERROR');
    } finally {
      await parser.destroy();
    }
  }

  // Remove control characters (keep newlines/tabs) and trim length.
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (!text) {
    throw new AppError('No readable text found in this file. Scanned images are not supported.', 400, 'VALIDATION_ERROR');
  }
  return text.slice(0, MAX_TEXT_CHARS);
}

module.exports = { uploadSingle, extractText, MAX_FILE_BYTES };

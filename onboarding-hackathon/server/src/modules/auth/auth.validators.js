const { body } = require('express-validator');

const email = body('email').trim().isEmail().withMessage('must be a valid email').toLowerCase();

exports.registerRules = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('must be 2-100 characters'),
  email,
  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('must be 8-72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('must contain a letter')
    .matches(/\d/)
    .withMessage('must contain a number'),
];

exports.loginRules = [email, body('password').isString().notEmpty().withMessage('is required')];

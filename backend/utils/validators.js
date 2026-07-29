/**
 * utils/validators.js
 * express-validator chains for contact routes
 */

const { body, param, query } = require('express-validator');

// ── Reusable field rules ──────────────────────────────────────────────────────

const phoneRule = body('phone')
  .notEmpty()
  .withMessage('Phone number is required')
  .trim()
  .isLength({ max: 20 })
  .withMessage('Phone number cannot exceed 20 characters')
  .matches(/^[+\-\s()0-9]{7,20}$/)
  .withMessage('Phone number must be valid (digits, spaces, +, -, parentheses)');

const emailRule = body('email')
  .optional({ checkFalsy: true })
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage('Must be a valid email address')
  .isLength({ max: 100 })
  .withMessage('Email cannot exceed 100 characters');

// ── Create / Update shared fields ─────────────────────────────────────────────

const sharedContactRules = [
  body('firstName')
    .notEmpty()
    .withMessage('First name is required')
    .trim()
    .isLength({ max: 50 })
    .withMessage('First name cannot exceed 50 characters'),

  body('lastName')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 50 })
    .withMessage('Last name cannot exceed 50 characters'),

  emailRule,

  body('company')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Company cannot exceed 100 characters'),

  body('jobTitle')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Job title cannot exceed 100 characters'),

  body('address')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address cannot exceed 200 characters'),

  body('city')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('City cannot exceed 100 characters'),

  body('state')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('State cannot exceed 100 characters'),

  body('country')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Country cannot exceed 100 characters'),

  body('zipCode')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Zip code cannot exceed 20 characters'),

  body('favorite')
    .optional()
    .isBoolean()
    .withMessage('Favorite must be a boolean'),

  body('notes')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
];

// ── Exported validation chains ────────────────────────────────────────────────

const createContactValidation = [phoneRule, ...sharedContactRules];

const updateContactValidation = [
  // Phone optional on update but must be valid if provided
  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Phone number cannot exceed 20 characters')
    .matches(/^[+\-\s()0-9]{7,20}$/)
    .withMessage('Phone number must be valid'),
  ...sharedContactRules,
];

const mongoIdValidation = [
  param('id').isMongoId().withMessage('Invalid contact ID'),
];

const searchValidation = [
  query('q').notEmpty().withMessage('Search query is required').trim(),
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];

module.exports = {
  createContactValidation,
  updateContactValidation,
  mongoIdValidation,
  searchValidation,
  paginationValidation,
};

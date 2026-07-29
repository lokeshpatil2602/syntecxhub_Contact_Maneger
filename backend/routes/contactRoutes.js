/**
 * routes/contactRoutes.js
 * Express router for /api/contacts
 */

const express = require('express');
const router = express.Router();

const {
  getContacts,
  getStats,
  searchContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
  toggleFavorite,
  exportContacts,
  importContacts,
} = require('../controllers/contactController');

const validate = require('../middleware/validateMiddleware');
const { handleAvatarUpload, handleCSVUpload } = require('../middleware/uploadMiddleware');

const {
  createContactValidation,
  updateContactValidation,
  mongoIdValidation,
  paginationValidation,
} = require('../utils/validators');

// ── Special routes (must come before /:id) ────────────────────────────────────
router.get('/stats', getStats);
router.get('/search', paginationValidation, validate, searchContacts);
router.get('/export', exportContacts);
router.post('/import', handleCSVUpload, importContacts);

// ── Collection routes ─────────────────────────────────────────────────────────
router
  .route('/')
  .get(paginationValidation, validate, getContacts)
  .post(handleAvatarUpload, createContactValidation, validate, createContact);

// ── Single resource routes ────────────────────────────────────────────────────
router
  .route('/:id')
  .get(mongoIdValidation, validate, getContactById)
  .put(handleAvatarUpload, mongoIdValidation, updateContactValidation, validate, updateContact)
  .delete(mongoIdValidation, validate, deleteContact);

router.patch('/:id/favorite', mongoIdValidation, validate, toggleFavorite);

module.exports = router;

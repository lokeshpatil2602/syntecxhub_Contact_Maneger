/**
 * controllers/contactController.js
 * All CRUD handlers for the Contact resource
 */

const path = require('path');
const fs = require('fs');
const Contact = require('../models/contactModel');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// ── GET /api/contacts ─────────────────────────────────────────────────────────
/**
 * @desc  Get all contacts with pagination, sorting
 * @route GET /api/contacts
 * @access Public
 */
const getContacts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // ── Sorting ───────────────────────────────────────────────────────────────
    let sortObj = { createdAt: -1 }; // default: newest first
    const sortBy = req.query.sortBy;
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    if (sortBy === 'firstName') sortObj = { firstName: sortOrder };
    else if (sortBy === 'lastName') sortObj = { lastName: sortOrder };
    else if (sortBy === 'createdAt') sortObj = { createdAt: sortOrder };
    else if (sortBy === 'company') sortObj = { company: sortOrder };

    // ── Filtering ─────────────────────────────────────────────────────────────
    const filter = {};
    if (req.query.favorite === 'true') filter.favorite = true;
    if (req.query.company) filter.company = new RegExp(req.query.company, 'i');

    const total = await Contact.countDocuments(filter);
    const contacts = await Contact.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean();

    sendSuccess(res, 200, 'Contacts retrieved successfully', contacts, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/contacts/stats ───────────────────────────────────────────────────
/**
 * @desc  Get dashboard statistics
 * @route GET /api/contacts/stats
 * @access Public
 */
const getStats = async (req, res, next) => {
  try {
    const [total, favorites, companiesResult, recentCount] = await Promise.all([
      Contact.countDocuments(),
      Contact.countDocuments({ favorite: true }),
      Contact.distinct('company', { company: { $ne: '' } }),
      Contact.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
    ]);

    const recentContacts = await Contact.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    sendSuccess(res, 200, 'Stats retrieved', {
      total,
      favorites,
      companies: companiesResult.length,
      recentlyAdded: recentCount,
      recentContacts,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/contacts/search ──────────────────────────────────────────────────
/**
 * @desc  Search contacts by name, phone, email, company
 * @route GET /api/contacts/search?q=term
 * @access Public
 */
const searchContacts = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      return sendError(res, 400, 'Search query is required');
    }

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // Build regex search across multiple fields
    const regex = new RegExp(q, 'i');
    const filter = {
      $or: [
        { firstName: regex },
        { lastName: regex },
        { phone: regex },
        { email: regex },
        { company: regex },
      ],
    };

    const total = await Contact.countDocuments(filter);
    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    sendSuccess(res, 200, `Found ${total} contact(s)`, contacts, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      query: q,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/contacts/:id ─────────────────────────────────────────────────────
/**
 * @desc  Get single contact by ID
 * @route GET /api/contacts/:id
 * @access Public
 */
const getContactById = async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id).lean();

    if (!contact) {
      return sendError(res, 404, 'Contact not found');
    }

    sendSuccess(res, 200, 'Contact retrieved successfully', contact);
  } catch (error) {
    next(error);
  }
};

// ── POST /api/contacts ────────────────────────────────────────────────────────
/**
 * @desc  Create a new contact
 * @route POST /api/contacts
 * @access Public
 */
const createContact = async (req, res, next) => {
  try {
    // Check duplicate phone
    const existing = await Contact.findOne({ phone: req.body.phone?.trim() });
    if (existing) {
      return sendError(res, 409, `A contact with phone "${req.body.phone}" already exists`);
    }

    const contactData = { ...req.body };

    // If an avatar was uploaded, attach the path
    if (req.file) {
      contactData.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const contact = await Contact.create(contactData);

    sendSuccess(res, 201, 'Contact created successfully', contact);
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/contacts/:id ─────────────────────────────────────────────────────
/**
 * @desc  Update a contact
 * @route PUT /api/contacts/:id
 * @access Public
 */
const updateContact = async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return sendError(res, 404, 'Contact not found');
    }

    // Check duplicate phone (exclude current contact)
    if (req.body.phone && req.body.phone.trim() !== contact.phone) {
      const duplicate = await Contact.findOne({
        phone: req.body.phone.trim(),
        _id: { $ne: req.params.id },
      });
      if (duplicate) {
        return sendError(res, 409, `A contact with phone "${req.body.phone}" already exists`);
      }
    }

    const updateData = { ...req.body };

    // If a new avatar was uploaded
    if (req.file) {
      // Delete old avatar if it's a local file
      if (contact.avatar && contact.avatar.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '..', contact.avatar);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updateData.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const updated = await Contact.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).lean();

    sendSuccess(res, 200, 'Contact updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

// ── DELETE /api/contacts/:id ──────────────────────────────────────────────────
/**
 * @desc  Delete a contact
 * @route DELETE /api/contacts/:id
 * @access Public
 */
const deleteContact = async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return sendError(res, 404, 'Contact not found');
    }

    // Delete avatar if local
    if (contact.avatar && contact.avatar.startsWith('/uploads/')) {
      const avatarPath = path.join(__dirname, '..', contact.avatar);
      if (fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath);
      }
    }

    await contact.deleteOne();

    sendSuccess(res, 200, 'Contact deleted successfully', { id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// ── PATCH /api/contacts/:id/favorite ─────────────────────────────────────────
/**
 * @desc  Toggle favorite status
 * @route PATCH /api/contacts/:id/favorite
 * @access Public
 */
const toggleFavorite = async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return sendError(res, 404, 'Contact not found');
    }

    contact.favorite = !contact.favorite;
    await contact.save();

    sendSuccess(res, 200, `Contact ${contact.favorite ? 'added to' : 'removed from'} favorites`, contact);
  } catch (error) {
    next(error);
  }
};

// ── GET /api/contacts/export ──────────────────────────────────────────────────
/**
 * @desc  Export contacts as CSV
 * @route GET /api/contacts/export
 * @access Public
 */
const exportContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 }).lean();

    if (!contacts.length) {
      return sendError(res, 404, 'No contacts to export');
    }

    // Build CSV manually for zero-dependency approach
    const fields = [
      'firstName', 'lastName', 'phone', 'email',
      'company', 'jobTitle', 'address', 'city',
      'state', 'country', 'zipCode', 'favorite', 'notes', 'createdAt',
    ];

    const escapeCSV = (val) => {
      if (val == null) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const header = fields.join(',');
    const rows = contacts.map((c) => fields.map((f) => escapeCSV(c[f])).join(','));
    const csv = [header, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="contacts.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

// ── POST /api/contacts/import ─────────────────────────────────────────────────
/**
 * @desc  Import contacts from CSV
 * @route POST /api/contacts/import
 * @access Public
 */
const importContacts = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 400, 'CSV file is required');
    }

    const csvParser = require('csv-parser');
    const results = [];

    await new Promise((resolve, reject) => {
      fs.createReadStream(req.file.path)
        .pipe(csvParser())
        .on('data', (row) => results.push(row))
        .on('end', resolve)
        .on('error', reject);
    });

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    if (!results.length) {
      return sendError(res, 400, 'CSV file is empty or invalid');
    }

    const created = [];
    const skipped = [];

    for (const row of results) {
      try {
        // Map CSV columns (case-insensitive)
        const normalize = (obj) => {
          const n = {};
          for (const key of Object.keys(obj)) {
            n[key.trim().toLowerCase().replace(/\s+/g, '')] = obj[key]?.trim();
          }
          return n;
        };
        const r = normalize(row);

        const phone = r['phone'] || r['phonenumber'];
        const firstName = r['firstname'] || r['first_name'] || r['first name'];

        if (!phone || !firstName) {
          skipped.push({ row, reason: 'Missing required fields (firstName, phone)' });
          continue;
        }

        const exists = await Contact.findOne({ phone });
        if (exists) {
          skipped.push({ row, reason: `Duplicate phone: ${phone}` });
          continue;
        }

        const contact = await Contact.create({
          firstName,
          lastName: r['lastname'] || r['last_name'] || r['last name'] || '',
          phone,
          email: r['email'] || '',
          company: r['company'] || '',
          jobTitle: r['jobtitle'] || r['job_title'] || r['job title'] || '',
          address: r['address'] || '',
          city: r['city'] || '',
          state: r['state'] || '',
          country: r['country'] || '',
          zipCode: r['zipcode'] || r['zip_code'] || r['zip code'] || '',
          favorite: r['favorite'] === 'true',
          notes: r['notes'] || '',
        });

        created.push(contact);
      } catch (e) {
        skipped.push({ row, reason: e.message });
      }
    }

    sendSuccess(res, 200, `Imported ${created.length} contacts, skipped ${skipped.length}`, {
      created: created.length,
      skipped: skipped.length,
      skippedDetails: skipped,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};

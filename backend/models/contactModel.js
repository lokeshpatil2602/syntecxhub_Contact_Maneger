/**
 * models/contactModel.js
 * Mongoose schema & model for Contact
 */

const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    // ── Required Fields ──────────────────────────────────────────────────────
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters'],
      default: '',
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      unique: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },

    // ── Optional Fields ──────────────────────────────────────────────────────
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [100, 'Email cannot exceed 100 characters'],
      default: '',
      validate: {
        validator: function (v) {
          if (!v || v === '') return true; // optional
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: (props) => `${props.value} is not a valid email address`,
      },
    },
    company: {
      type: String,
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
      default: '',
    },
    jobTitle: {
      type: String,
      trim: true,
      maxlength: [100, 'Job title cannot exceed 100 characters'],
      default: '',
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters'],
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters'],
      default: '',
    },
    state: {
      type: String,
      trim: true,
      maxlength: [100, 'State cannot exceed 100 characters'],
      default: '',
    },
    country: {
      type: String,
      trim: true,
      maxlength: [100, 'Country cannot exceed 100 characters'],
      default: '',
    },
    zipCode: {
      type: String,
      trim: true,
      maxlength: [20, 'Zip code cannot exceed 20 characters'],
      default: '',
    },
    favorite: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
      default: '',
    },
    avatar: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt automatically
    versionKey: false,
  }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// Text index for full-text search
contactSchema.index({
  firstName: 'text',
  lastName: 'text',
  email: 'text',
  phone: 'text',
  company: 'text',
});

// Regular indexes for common queries
contactSchema.index({ favorite: 1 });
contactSchema.index({ createdAt: -1 });
contactSchema.index({ company: 1 });

// ── Virtual: fullName ─────────────────────────────────────────────────────────
contactSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});

// ── Pre-save: sanitize phone ──────────────────────────────────────────────────
contactSchema.pre('save', function (next) {
  if (this.phone) {
    // Remove extra spaces
    this.phone = this.phone.trim();
  }
  next();
});

const Contact = mongoose.model('Contact', contactSchema);

module.exports = Contact;

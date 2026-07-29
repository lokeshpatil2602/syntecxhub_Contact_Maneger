import { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  User,
  Phone,
  Mail,
  Building2,
  Briefcase,
  MapPin,
  FileText,
  Star,
  Camera,
  Save,
  X,
  Tag,
} from 'lucide-react';
import Avatar from './Avatar';

const FIELD_SECTIONS = [
  {
    title: 'Basic Information',
    fields: [
      { name: 'firstName', label: 'First Name', icon: User, required: true, placeholder: 'John', colSpan: 1 },
      { name: 'lastName', label: 'Last Name', icon: User, placeholder: 'Doe', colSpan: 1 },
      { name: 'phone', label: 'Phone Number', icon: Phone, required: true, placeholder: '+1 (555) 000-0000', type: 'tel', colSpan: 1 },
      { name: 'email', label: 'Email Address', icon: Mail, placeholder: 'john@example.com', type: 'email', colSpan: 1 },
    ],
  },
  {
    title: 'Professional Details',
    fields: [
      { name: 'company', label: 'Company', icon: Building2, placeholder: 'Acme Corp', colSpan: 1 },
      { name: 'jobTitle', label: 'Job Title', icon: Briefcase, placeholder: 'Software Engineer', colSpan: 1 },
    ],
  },
  {
    title: 'Address',
    fields: [
      { name: 'address', label: 'Street Address', icon: MapPin, placeholder: '123 Main St', colSpan: 2 },
      { name: 'city', label: 'City', icon: MapPin, placeholder: 'New York', colSpan: 1 },
      { name: 'state', label: 'State', icon: MapPin, placeholder: 'NY', colSpan: 1 },
      { name: 'country', label: 'Country', icon: MapPin, placeholder: 'United States', colSpan: 1 },
      { name: 'zipCode', label: 'Zip Code', icon: MapPin, placeholder: '10001', colSpan: 1 },
    ],
  },
];

function FieldIcon({ Icon, hasError }) {
  return (
    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
      <Icon className={`w-4 h-4 ${hasError ? 'text-red-400' : 'text-slate-400'}`} />
    </div>
  );
}

function ContactForm({ defaultValues = {}, onSubmit, onCancel, isLoading = false, submitLabel = 'Save Contact' }) {
  const [avatarPreview, setAvatarPreview] = useState(defaultValues.avatar || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState(defaultValues.tags || []);
  const fileInputRef = useRef();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch,
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      company: '',
      jobTitle: '',
      address: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
      favorite: false,
      notes: '',
      ...defaultValues,
    },
  });

  const firstName = watch('firstName');
  const lastName = watch('lastName');

  useEffect(() => {
    reset({ ...defaultValues });
    setAvatarPreview(defaultValues.avatar || '');
    setTags(defaultValues.tags || []);
  }, [defaultValues._id]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const removeTag = (tag) => setTags(tags.filter((t) => t !== tag));

  const handleFormSubmit = (data) => {
    const payload = { ...data, tags };

    if (avatarFile) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, val]) => {
        if (Array.isArray(val)) {
          val.forEach((v) => formData.append(key, v));
        } else {
          formData.append(key, val);
        }
      });
      formData.append('avatar', avatarFile);
      onSubmit(formData);
    } else {
      onSubmit(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      {/* Avatar upload */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative group">
          <Avatar
            firstName={firstName}
            lastName={lastName}
            avatar={avatarPreview}
            size="xl"
            className="cursor-pointer"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Change avatar"
          >
            <Camera className="w-6 h-6 text-white" />
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-2 text-xs text-primary-600 dark:text-primary-400 hover:underline"
        >
          {avatarPreview ? 'Change photo' : 'Upload photo'}
        </button>
      </div>

      {/* Favorite toggle */}
      <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <div className="relative">
            <input
              type="checkbox"
              {...register('favorite')}
              className="sr-only peer"
            />
            <div className="w-10 h-5 rounded-full bg-slate-200 dark:bg-slate-600 peer-checked:bg-amber-400 transition-colors" />
            <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
          </div>
          <Star className="w-4 h-4 text-amber-500" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Mark as Favorite</span>
        </label>
      </div>

      {/* Field sections */}
      {FIELD_SECTIONS.map((section, si) => (
        <motion.div
          key={section.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: si * 0.07 }}
          className="mb-6"
        >
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 flex items-center justify-center text-xs font-bold">
              {si + 1}
            </span>
            {section.title}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {section.fields.map(({ name, label, icon: Icon, required, placeholder, type = 'text', colSpan }) => {
              const err = errors[name];
              return (
                <div
                  key={name}
                  className={colSpan === 2 ? 'sm:col-span-2' : ''}
                >
                  <label htmlFor={name} className="label">
                    {label}
                    {required && <span className="text-red-400 ml-0.5">*</span>}
                  </label>
                  <div className="relative">
                    <FieldIcon Icon={Icon} hasError={!!err} />
                    <input
                      id={name}
                      type={type}
                      placeholder={placeholder}
                      {...register(name, {
                        required: required ? `${label} is required` : false,
                        ...(name === 'phone' && {
                          pattern: {
                            value: /^[+\-\s()0-9]{7,20}$/,
                            message: 'Enter a valid phone number',
                          },
                        }),
                        ...(name === 'email' && {
                          pattern: {
                            value: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Enter a valid email address',
                          },
                        }),
                        maxLength: {
                          value: name === 'notes' ? 1000 : name === 'address' ? 200 : 100,
                          message: `Too long`,
                        },
                      })}
                      className={`input pl-9 ${err ? 'input-error' : ''}`}
                      aria-invalid={!!err}
                      aria-describedby={err ? `${name}-error` : undefined}
                    />
                  </div>
                  {err && (
                    <p id={`${name}-error`} className="mt-1 text-xs text-red-500 flex items-center gap-1">
                      {err.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      ))}

      {/* Notes */}
      <div className="mb-6">
        <label htmlFor="notes" className="label">
          <FileText className="w-3.5 h-3.5 inline mr-1" />
          Notes
        </label>
        <textarea
          id="notes"
          rows={3}
          placeholder="Any additional notes about this contact…"
          {...register('notes', { maxLength: { value: 1000, message: 'Notes cannot exceed 1000 characters' } })}
          className={`input resize-none ${errors.notes ? 'input-error' : ''}`}
        />
        {errors.notes && (
          <p className="mt-1 text-xs text-red-500">{errors.notes.message}</p>
        )}
      </div>

      {/* Tags */}
      <div className="mb-8">
        <label className="label">
          <Tag className="w-3.5 h-3.5 inline mr-1" />
          Tags
        </label>
        <div className="flex gap-2 mb-2 flex-wrap">
          {tags.map((tag) => (
            <span
              key={tag}
              className="badge bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 gap-1"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:text-red-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            placeholder="Add a tag and press Enter"
            className="input flex-1"
          />
          <button type="button" onClick={addTag} className="btn-outline">
            Add
          </button>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 justify-end pt-2 border-t border-slate-100 dark:border-slate-700">
        <button type="button" onClick={onCancel} className="btn-outline gap-2">
          <X className="w-4 h-4" />
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary gap-2"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving…
            </span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default ContactForm;

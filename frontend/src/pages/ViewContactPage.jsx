import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Phone,
  Mail,
  Building2,
  Briefcase,
  MapPin,
  FileText,
  Star,
  Pencil,
  Trash2,
  ArrowLeft,
  Calendar,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { useContacts } from '../context/ContactContext';
import Avatar from '../components/Avatar';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, fullName } from '../utils/helpers';

function InfoRow({ icon: Icon, label, value, isLink = false, href = '' }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-50 dark:border-slate-700/50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-primary-500" />
      </div>
      <div>
        <p className="text-xs text-slate-400 dark:text-slate-500">{label}</p>
        {isLink ? (
          <a href={href} className="text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium">
            {value}
          </a>
        ) : (
          <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">{value}</p>
        )}
      </div>
    </div>
  );
}

function ViewContactPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contact, loading, error, fetchContact, toggleFavorite, deleteContact } = useContacts();
  const [showDelete, setShowDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchContact(id);
  }, [id]);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteContact(id);
      navigate('/contacts');
    } finally {
      setDeleteLoading(false);
      setShowDelete(false);
    }
  };

  if (loading && !contact) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <LoadingSpinner text="Loading contact…" />
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="card p-10 text-center">
          <AlertCircle className="w-12 h-12 text-danger mx-auto mb-3" />
          <p className="text-slate-700 dark:text-slate-300 mb-4">{error || 'Contact not found'}</p>
          <Link to="/contacts" className="btn-primary">
            Back to Contacts
          </Link>
        </div>
      </div>
    );
  }

  // Build address string
  const addressParts = [contact.address, contact.city, contact.state, contact.country, contact.zipCode].filter(Boolean);
  const fullAddress = addressParts.join(', ') || '';

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile card header */}
        <div className="card overflow-hidden mb-5">
          {/* Gradient banner */}
          <div className="h-28 gradient-header relative">
            {contact.favorite && (
              <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                <span className="text-xs text-white font-medium">Favorite</span>
              </div>
            )}
          </div>

          {/* Avatar + basic info */}
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10 mb-4">
              <Avatar
                firstName={contact.firstName}
                lastName={contact.lastName}
                avatar={contact.avatar}
                size="xl"
                className="ring-4 ring-white dark:ring-slate-800 shadow-xl"
              />
              <div className="flex-1 min-w-0 sm:mb-1">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                  {fullName(contact.firstName, contact.lastName)}
                </h1>
                {(contact.jobTitle || contact.company) && (
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    {[contact.jobTitle, contact.company].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>
              {/* Action buttons */}
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => toggleFavorite(contact._id)}
                  className={`p-2.5 rounded-xl transition-all duration-200 ${
                    contact.favorite
                      ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-500'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:text-amber-400'
                  }`}
                  aria-label="Toggle favorite"
                >
                  <Star className={`w-4 h-4 ${contact.favorite ? 'fill-amber-400' : ''}`} />
                </button>
                <Link
                  to={`/contacts/${id}/edit`}
                  className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-all duration-200"
                  aria-label="Edit contact"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setShowDelete(true)}
                  className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-danger hover:bg-red-50 dark:hover:bg-red-900/30 transition-all duration-200"
                  aria-label="Delete contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tags */}
            {contact.tags?.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap mt-2">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                {contact.tags.map((tag) => (
                  <span key={tag} className="badge bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Contact info */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
              Contact Info
            </h2>
            <InfoRow icon={Phone} label="Phone" value={contact.phone} isLink href={`tel:${contact.phone}`} />
            <InfoRow icon={Mail} label="Email" value={contact.email} isLink href={`mailto:${contact.email}`} />
          </div>

          {/* Professional */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
              Professional
            </h2>
            <InfoRow icon={Building2} label="Company" value={contact.company} />
            <InfoRow icon={Briefcase} label="Job Title" value={contact.jobTitle} />
          </div>

          {/* Address */}
          {fullAddress && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
                Address
              </h2>
              <InfoRow icon={MapPin} label="Full Address" value={fullAddress} />
            </div>
          )}

          {/* Notes & metadata */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 uppercase tracking-wide">
              Other
            </h2>
            {contact.notes && (
              <InfoRow icon={FileText} label="Notes" value={contact.notes} />
            )}
            <InfoRow icon={Calendar} label="Created" value={formatDate(contact.createdAt)} />
            <InfoRow icon={Calendar} label="Last Updated" value={formatDate(contact.updatedAt)} />
          </div>
        </div>
      </motion.div>

      {/* Delete modal */}
      <ConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete Contact"
        message={`Are you sure you want to permanently delete "${fullName(contact?.firstName, contact?.lastName)}"?`}
      />
    </div>
  );
}

export default ViewContactPage;

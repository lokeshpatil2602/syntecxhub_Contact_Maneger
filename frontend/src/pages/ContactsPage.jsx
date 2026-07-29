import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Star,
  Pencil,
  Trash2,
  Eye,
  ArrowUpDown,
  Filter,
  Download,
  Upload,
  ChevronDown,
} from 'lucide-react';
import { useContacts } from '../context/ContactContext';
import Avatar from '../components/Avatar';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { fullName, formatDate, truncate } from '../utils/helpers';
import { exportContacts, importContacts } from '../services/contactService';
import { downloadBlob } from '../utils/helpers';
import toast from 'react-hot-toast';

const SORT_OPTIONS = [
  { value: 'createdAt-desc', label: 'Newest First' },
  { value: 'createdAt-asc', label: 'Oldest First' },
  { value: 'firstName-asc', label: 'A → Z' },
  { value: 'firstName-desc', label: 'Z → A' },
  { value: 'company-asc', label: 'Company A → Z' },
];

function ContactsPage() {
  const {
    contacts,
    loading,
    meta,
    fetchContacts,
    deleteContact,
    toggleFavorite,
    setPage,
    setSort,
    setFilterFavorite,
    filterFavorite,
    sortBy,
    sortOrder,
  } = useContacts();

  const [searchParams] = useSearchParams();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  // Sync URL param favorite filter
  useEffect(() => {
    const fav = searchParams.get('favorite') === 'true';
    setFilterFavorite(fav);
  }, [searchParams]);

  // Fetch whenever sort/page/filter changes
  useEffect(() => {
    fetchContacts();
  }, [meta.page, sortBy, sortOrder, filterFavorite]);

  const handlePageChange = (page) => {
    setPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (val) => {
    const [by, order] = val.split('-');
    setSort(by, order);
    setSortOpen(false);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await deleteContact(deleteTarget._id);
      setDeleteTarget(null);
      // Refresh after delete (might need to go back a page)
      if (contacts.length === 1 && meta.page > 1) {
        setPage(meta.page - 1);
      } else {
        fetchContacts();
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const response = await exportContacts();
      downloadBlob(response.data, 'contacts.csv');
      toast.success('Contacts exported successfully');
    } catch {
      toast.error('Export failed');
    } finally {
      setExportLoading(false);
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImportLoading(true);
    try {
      const res = await importContacts(file);
      toast.success(`Imported ${res.data.created} contacts`);
      fetchContacts();
    } catch (err) {
      toast.error(err.message || 'Import failed');
    } finally {
      setImportLoading(false);
      e.target.value = '';
    }
  };

  const currentSortValue = `${sortBy}-${sortOrder}`;
  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === currentSortValue)?.label || 'Sort';

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Contacts</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {meta.total > 0 ? `${meta.total} contact${meta.total !== 1 ? 's' : ''}` : 'No contacts'}
            {filterFavorite ? ' · Favorites' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filter */}
          <div className="relative">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className={`btn-outline text-xs gap-1.5 ${filterFavorite ? 'border-amber-400 text-amber-600 bg-amber-50 dark:bg-amber-900/20' : ''}`}
            >
              <Filter className="w-3.5 h-3.5" />
              Filter
              {filterFavorite && <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />}
            </button>
            {filterOpen && (
              <div className="absolute right-0 top-full mt-1 z-10 w-44 card p-2 shadow-lg">
                <button
                  onClick={() => { setFilterFavorite(!filterFavorite); setFilterOpen(false); setPage(1); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    filterFavorite
                      ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  {filterFavorite ? '✓ ' : ''}Favorites only
                </button>
              </div>
            )}
          </div>

          {/* Sort */}
          <div className="relative">
            <button
              onClick={() => setSortOpen(!sortOpen)}
              className="btn-outline text-xs gap-1.5"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              {currentSortLabel}
              <ChevronDown className="w-3 h-3" />
            </button>
            {sortOpen && (
              <div className="absolute right-0 top-full mt-1 z-10 w-48 card p-2 shadow-lg">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleSortChange(opt.value)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      currentSortValue === opt.value
                        ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Import */}
          <label className="btn-outline text-xs gap-1.5 cursor-pointer">
            {importLoading ? (
              <span className="w-3.5 h-3.5 border border-slate-400 border-t-slate-700 rounded-full animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
          </label>

          {/* Export */}
          <button onClick={handleExport} disabled={exportLoading} className="btn-outline text-xs gap-1.5">
            {exportLoading ? (
              <span className="w-3.5 h-3.5 border border-slate-400 border-t-slate-700 rounded-full animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Export CSV
          </button>

          {/* Add */}
          <Link to="/contacts/add" className="btn-primary text-xs gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add Contact
          </Link>
        </div>
      </div>

      {/* Table card */}
      <div className="card overflow-hidden">
        {loading && contacts.length === 0 ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner text="Loading contacts…" />
          </div>
        ) : contacts.length === 0 ? (
          <EmptyState
            title={filterFavorite ? 'No favorite contacts' : 'No contacts found'}
            description={
              filterFavorite
                ? 'Mark contacts as favorites using the star icon.'
                : 'Add your first contact to get started.'
            }
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                  <tr>
                    <th className="table-header">Contact</th>
                    <th className="table-header">Phone</th>
                    <th className="table-header">Email</th>
                    <th className="table-header">Company</th>
                    <th className="table-header text-center">Favorite</th>
                    <th className="table-header text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                  <AnimatePresence>
                    {contacts.map((contact, i) => (
                      <motion.tr
                        key={contact._id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        {/* Contact name + avatar */}
                        <td className="table-cell">
                          <div className="flex items-center gap-3">
                            <Avatar
                              firstName={contact.firstName}
                              lastName={contact.lastName}
                              avatar={contact.avatar}
                              size="sm"
                            />
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-white text-sm">
                                {fullName(contact.firstName, contact.lastName)}
                              </p>
                              <p className="text-xs text-slate-400">{contact.jobTitle || formatDate(contact.createdAt)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="table-cell font-mono text-xs">{contact.phone}</td>
                        <td className="table-cell">
                          <span className="text-xs">{truncate(contact.email, 25) || '—'}</span>
                        </td>
                        <td className="table-cell">
                          <span className="text-xs">{truncate(contact.company, 20) || '—'}</span>
                        </td>
                        {/* Favorite */}
                        <td className="table-cell text-center">
                          <button
                            onClick={() => toggleFavorite(contact._id)}
                            className="p-1.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                            aria-label={contact.favorite ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            <Star
                              className={`w-4 h-4 transition-colors ${
                                contact.favorite
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-300 dark:text-slate-600'
                              }`}
                            />
                          </button>
                        </td>
                        {/* Actions */}
                        <td className="table-cell">
                          <div className="flex items-center justify-center gap-1">
                            <Link
                              to={`/contacts/${contact._id}`}
                              className="p-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 text-slate-400 hover:text-primary-600 transition-colors"
                              aria-label="View contact"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              to={`/contacts/${contact._id}/edit`}
                              className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-400 hover:text-blue-600 transition-colors"
                              aria-label="Edit contact"
                            >
                              <Pencil className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => setDeleteTarget(contact)}
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-danger transition-colors"
                              aria-label="Delete contact"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {contacts.map((contact) => (
                <div key={contact._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar
                      firstName={contact.firstName}
                      lastName={contact.lastName}
                      avatar={contact.avatar}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-800 dark:text-white text-sm truncate">
                          {fullName(contact.firstName, contact.lastName)}
                        </p>
                        {contact.favorite && (
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{contact.phone}</p>
                      {contact.company && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{contact.company}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => toggleFavorite(contact._id)} className="p-1.5">
                        <Star className={`w-4 h-4 ${contact.favorite ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                      </button>
                      <Link to={`/contacts/${contact._id}`} className="p-1.5 text-slate-400 hover:text-primary-600">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link to={`/contacts/${contact._id}/edit`} className="p-1.5 text-slate-400 hover:text-blue-600">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button onClick={() => setDeleteTarget(contact)} className="p-1.5 text-slate-400 hover:text-danger">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="px-5 pb-5 pt-2">
              <Pagination meta={meta} onPageChange={handlePageChange} />
            </div>
          </>
        )}
      </div>

      {/* Delete confirmation modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete Contact"
        message={`Are you sure you want to delete "${fullName(deleteTarget?.firstName, deleteTarget?.lastName)}"? This action cannot be undone.`}
      />
    </div>
  );
}

export default ContactsPage;

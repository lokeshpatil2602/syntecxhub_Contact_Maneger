import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Pencil, ArrowLeft, AlertCircle } from 'lucide-react';
import { useContacts } from '../context/ContactContext';
import ContactForm from '../components/ContactForm';
import LoadingSpinner from '../components/LoadingSpinner';

function EditContactPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contact, loading, error, fetchContact, updateContact } = useContacts();

  useEffect(() => {
    fetchContact(id);
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      const updated = await updateContact(id, data);
      navigate(`/contacts/${updated._id}`);
    } catch {
      // Error shown via toast in context
    }
  };

  if (loading && !contact) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <LoadingSpinner text="Loading contact…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card p-8 text-center">
          <AlertCircle className="w-12 h-12 text-danger mx-auto mb-3" />
          <p className="text-slate-700 dark:text-slate-300">{error}</p>
          <button onClick={() => navigate('/contacts')} className="btn-primary mt-4">
            Back to Contacts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Pencil className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Edit Contact</h1>
              <p className="text-blue-100 text-xs">Update the contact details below</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-6">
          {contact && (
            <ContactForm
              defaultValues={contact}
              onSubmit={handleSubmit}
              onCancel={() => navigate(`/contacts/${id}`)}
              isLoading={loading}
              submitLabel="Save Changes"
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default EditContactPage;

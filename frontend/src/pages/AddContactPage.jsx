import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { useContacts } from '../context/ContactContext';
import ContactForm from '../components/ContactForm';

function AddContactPage() {
  const navigate = useNavigate();
  const { createContact, loading } = useContacts();

  const handleSubmit = async (data) => {
    try {
      const contact = await createContact(data);
      navigate(`/contacts/${contact._id}`);
    } catch {
      // Error handled in context (toast shown there)
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 gradient-header rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Add New Contact</h1>
              <p className="text-blue-100 text-xs">Fill in the details below</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-6">
          <ContactForm
            onSubmit={handleSubmit}
            onCancel={() => navigate('/contacts')}
            isLoading={loading}
            submitLabel="Create Contact"
          />
        </div>
      </motion.div>
    </div>
  );
}

export default AddContactPage;

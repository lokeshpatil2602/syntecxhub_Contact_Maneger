import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Star, Building2, Clock, ArrowRight, UserPlus } from 'lucide-react';
import { useContacts } from '../context/ContactContext';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { formatDate, fullName } from '../utils/helpers';

function HomePage() {
  const { stats, loading, fetchStats } = useContacts();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statCards = [
    { title: 'Total Contacts', value: stats?.total, icon: Users, color: 'primary' },
    { title: 'Favorites', value: stats?.favorites, icon: Star, color: 'amber' },
    { title: 'Companies', value: stats?.companies, icon: Building2, color: 'secondary' },
    { title: 'Added This Week', value: stats?.recentlyAdded, icon: Clock, color: 'green' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Gradient Hero */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl gradient-header p-6 md:p-8 mb-8 text-white relative overflow-hidden"
      >
        {/* Decorative blobs */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-white/10 rounded-full blur-xl" />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">
              Welcome to Contact Manager 👋
            </h1>
            <p className="text-blue-100 text-sm md:text-base">
              Keep track of all your important contacts in one place.
            </p>
          </div>
          <Link
            to="/contacts/add"
            className="flex items-center gap-2 bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-xl shadow-lg hover:shadow-xl hover:bg-blue-50 transition-all duration-200 text-sm flex-shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Add Contact
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <StatCard key={card.title} {...card} index={i} />
        ))}
      </div>

      {/* Recent contacts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-slate-800 dark:text-white">
            Recently Added
          </h2>
          <Link
            to="/contacts"
            className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading && !stats && (
          <div className="flex justify-center py-8">
            <LoadingSpinner text="Loading contacts…" />
          </div>
        )}

        {!loading && stats?.recentContacts?.length === 0 && (
          <EmptyState
            title="No contacts yet"
            description="Add your first contact to get started."
            actionTo="/contacts/add"
          />
        )}

        {stats?.recentContacts?.length > 0 && (
          <div className="space-y-3">
            {stats.recentContacts.map((contact, i) => (
              <motion.div
                key={contact._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.05 }}
              >
                <Link
                  to={`/contacts/${contact._id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"
                >
                  <Avatar
                    firstName={contact.firstName}
                    lastName={contact.lastName}
                    avatar={contact.avatar}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {fullName(contact.firstName, contact.lastName)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {contact.company || contact.phone || contact.email || '—'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {contact.favorite && (
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    )}
                    <span className="text-xs text-slate-400 hidden sm:block">
                      {formatDate(contact.createdAt)}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-primary-500 transition-colors" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default HomePage;

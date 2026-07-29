import { motion } from 'framer-motion';

function StatCard({ title, value, icon: Icon, color = 'primary', trend, index = 0 }) {
  const colorMap = {
    primary: {
      bg: 'bg-primary-50 dark:bg-primary-900/20',
      icon: 'text-primary-600 dark:text-primary-400',
      value: 'text-primary-700 dark:text-primary-300',
      badge: 'bg-primary-100 dark:bg-primary-900/40',
    },
    secondary: {
      bg: 'bg-secondary-50 dark:bg-secondary-900/20',
      icon: 'text-secondary-600 dark:text-secondary-400',
      value: 'text-secondary-700 dark:text-secondary-300',
      badge: 'bg-secondary-100 dark:bg-secondary-900/40',
    },
    amber: {
      bg: 'bg-amber-50 dark:bg-amber-900/20',
      icon: 'text-amber-600 dark:text-amber-400',
      value: 'text-amber-700 dark:text-amber-300',
      badge: 'bg-amber-100 dark:bg-amber-900/40',
    },
    green: {
      bg: 'bg-green-50 dark:bg-green-900/20',
      icon: 'text-green-600 dark:text-green-400',
      value: 'text-green-700 dark:text-green-300',
      badge: 'bg-green-100 dark:bg-green-900/40',
    },
    violet: {
      bg: 'bg-violet-50 dark:bg-violet-900/20',
      icon: 'text-violet-600 dark:text-violet-400',
      value: 'text-violet-700 dark:text-violet-300',
      badge: 'bg-violet-100 dark:bg-violet-900/40',
    },
  };

  const c = colorMap[color] || colorMap.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="card card-hover p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            {title}
          </p>
          <p className={`text-3xl font-bold ${c.value}`}>{value ?? '—'}</p>
          {trend && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{trend}</p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-2xl ${c.bg} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-6 h-6 ${c.icon}`} />
        </div>
      </div>
    </motion.div>
  );
}

export default StatCard;

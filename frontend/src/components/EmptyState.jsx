import { UserX } from 'lucide-react';
import { Link } from 'react-router-dom';

function EmptyState({
  title = 'No contacts found',
  description = 'Get started by adding your first contact.',
  icon: Icon = UserX,
  action,
  actionLabel = 'Add Contact',
  actionTo = '/contacts/add',
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {/* Illustration */}
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
          <Icon className="w-12 h-12 text-primary-400 dark:text-primary-500" />
        </div>
        {/* Decorative circles */}
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-200 dark:bg-amber-900/40" />
        <div className="absolute -bottom-1 -left-3 w-4 h-4 rounded-full bg-secondary-200 dark:bg-secondary-900/40" />
      </div>

      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">{description}</p>

      {action ? (
        <button onClick={action} className="btn-primary">
          {actionLabel}
        </button>
      ) : (
        <Link to={actionTo} className="btn-primary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;

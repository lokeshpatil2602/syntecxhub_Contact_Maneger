import { NavLink, Link } from 'react-router-dom';
import {
  Users,
  Home,
  UserPlus,
  Star,
  X,
  BookUser,
} from 'lucide-react';
import { useContacts } from '../context/ContactContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/contacts', label: 'All Contacts', icon: Users },
  { to: '/contacts/add', label: 'Add Contact', icon: UserPlus },
];

function Sidebar({ isOpen, onClose }) {
  const { stats } = useContacts();

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-800
        border-r border-slate-100 dark:border-slate-700
        transform transition-transform duration-300 ease-in-out
        flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}
    >
      {/* Logo / Brand */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100 dark:border-slate-700">
        <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
          <div className="w-9 h-9 rounded-xl gradient-header flex items-center justify-center shadow-lg">
            <BookUser className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-800 dark:text-white">
            Contact <span className="text-primary-600">Manager</span>
          </span>
        </Link>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Menu
        </p>

        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <Icon className="w-4.5 h-4.5 flex-shrink-0 w-[18px] h-[18px]" />
            <span>{label}</span>
          </NavLink>
        ))}

        <div className="pt-4">
          <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Filters
          </p>
          <NavLink
            to="/contacts?favorite=true"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <Star className="w-[18px] h-[18px] flex-shrink-0" />
            <span>Favorites</span>
            {stats?.favorites > 0 && (
              <span className="ml-auto badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                {stats.favorites}
              </span>
            )}
          </NavLink>
        </div>
      </nav>

      {/* Stats summary */}
      {stats && (
        <div className="mx-3 mb-4 p-3 rounded-xl gradient-card border border-primary-100 dark:border-slate-700">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Overview</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <p className="text-lg font-bold text-primary-600">{stats.total}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-amber-500">{stats.favorites}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Favorites</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;

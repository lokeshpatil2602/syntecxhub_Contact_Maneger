import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useContacts } from '../context/ContactContext';
import { debounce } from '../utils/helpers';

function Navbar({ onMenuClick }) {
  const { isDark, toggleTheme } = useTheme();
  const { searchContacts, fetchContacts } = useContacts();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  // Debounced search
  const debouncedSearch = useRef(
    debounce((q) => {
      if (q.trim()) {
        navigate('/contacts');
        searchContacts(q);
      } else {
        fetchContacts();
      }
    }, 350)
  ).current;

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    debouncedSearch(val);
  };

  const handleClear = () => {
    setQuery('');
    fetchContacts();
    inputRef.current?.focus();
  };

  // Keyboard shortcut: Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-700 px-4 md:px-6 lg:px-8 h-16 flex items-center gap-4">
      {/* Hamburger – mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
      </button>

      {/* Search bar */}
      <div
        className={`flex-1 max-w-lg relative flex items-center bg-slate-100 dark:bg-slate-700/50 rounded-xl transition-all duration-200 ${
          focused ? 'ring-2 ring-primary-500' : ''
        }`}
      >
        <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search contacts… (Ctrl+K)"
          value={query}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent pl-9 pr-8 py-2.5 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            <X className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )}
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Light mode' : 'Dark mode'}
      >
        {isDark ? (
          <Sun className="w-4.5 h-4.5 w-[18px] h-[18px] text-amber-400" />
        ) : (
          <Moon className="w-[18px] h-[18px] text-slate-600" />
        )}
      </button>
    </header>
  );
}

export default Navbar;

import { BookUser } from 'lucide-react';

function Footer() {
  return (
    <footer className="border-t border-slate-100 dark:border-slate-700 px-6 py-4 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
      <div className="flex items-center gap-1.5">
        <BookUser className="w-3.5 h-3.5 text-primary-500" />
        <span className="font-medium text-slate-500 dark:text-slate-400">Contact Manager</span>
      </div>
      <span>© {new Date().getFullYear()} · Built with MERN Stack</span>
    </footer>
  );
}

export default Footer;

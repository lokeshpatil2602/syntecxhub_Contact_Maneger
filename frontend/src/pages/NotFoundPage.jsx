import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';

function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="max-w-md"
      >
        {/* 404 number */}
        <div className="relative mb-8">
          <h1 className="text-[120px] md:text-[160px] font-black leading-none text-transparent bg-clip-text gradient-header select-none">
            404
          </h1>
          {/* Decorative dots */}
          <div className="absolute top-6 right-0 w-8 h-8 rounded-full bg-amber-200 dark:bg-amber-900/40 blur-sm" />
          <div className="absolute bottom-4 left-4 w-5 h-5 rounded-full bg-secondary-200 dark:bg-secondary-900/40 blur-sm" />
        </div>

        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-3">Page Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => window.history.back()} className="btn-outline gap-2">
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <Link to="/" className="btn-primary gap-2">
            <Home className="w-4 h-4" />
            Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default NotFoundPage;

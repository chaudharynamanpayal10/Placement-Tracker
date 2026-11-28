import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4">
      <div className="card max-w-md p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-50 text-royal-600 dark:bg-royal-950/60 dark:text-royal-400">
          <FileQuestion className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-navy-900 dark:text-white">404</h1>
        <p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-200">
          Page Not Found
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          The page you requested does not exist or you do not have permission to view it.
        </p>
        <Link to="/" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}

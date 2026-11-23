import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-extrabold text-slate-900">404</h1>
      <h2 className="mt-2 text-2xl font-bold text-slate-700">Page Not Found</h2>
      <p className="mt-2 text-sm text-slate-500 max-w-md">
        The page you are looking for does not exist or hasn&apos;t been implemented in this phase yet.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700 transition"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
};

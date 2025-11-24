import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-3xl border border-slate-200 bg-white/90 px-8 py-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">404</p>
    <h1 className="font-display text-4xl font-semibold text-slate-900 dark:text-white">Page not found</h1>
    <p className="text-slate-600 dark:text-slate-300">
      We couldn’t find the page you’re looking for. Check the URL or explore the tools list.
    </p>
    <Link
      to="/"
      className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
    >
      Back to home
    </Link>
  </div>
);

export default NotFound;



import Logo from '../assets/logo.png';

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-100 bg-white/80 py-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <img src={Logo} alt="Logo" className="h-6 w-6 opacity-80" />
          <p>© {year} KindaWorks by <a href="https://www.shivanshpandey.me/" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">Shivansh Pandey</a></p>
        </div>
        <p className="text-xs">
          Built with React, Vite, and Tailwind CSS — all tools run locally in your browser.
        </p>
      </div>
    </footer>
  );
};

export default Footer;



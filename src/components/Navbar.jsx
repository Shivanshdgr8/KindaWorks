import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import SearchInput from './SearchInput';
import { categories } from '../data/toolData';

import Logo from '../assets/logo.png';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClasses = ({ isActive }) =>
    `text-sm font-medium transition hover:text-brand-600 ${isActive ? 'text-brand-600' : 'text-slate-600 dark:text-slate-300'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <img src={Logo} alt="KindaWorks" className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              KindaWorks
            </span>
          </Link>
          <div className="hidden flex-1 items-center justify-center gap-6 lg:flex">
            {categories.map((category) => (
              <NavLink
                key={category.id}
                to={`/category/${category.id}`}
                className={navLinkClasses}
              >
                {category.name}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              className="rounded-2xl border border-slate-200 bg-white/80 p-2 text-slate-700 shadow-sm transition hover:border-brand-500 lg:hidden dark:border-slate-700 dark:bg-slate-900"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <div className="hidden lg:block">
          <SearchInput />
        </div>
      </div>
      {mobileOpen ? (
        <div className="border-t border-slate-100 bg-white px-4 pb-6 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
          <SearchInput className="mt-3" />
          <nav className="mt-4 grid gap-2">
            {categories.map((category) => (
              <NavLink
                key={category.id}
                to={`/category/${category.id}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {category.name}
              </NavLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;



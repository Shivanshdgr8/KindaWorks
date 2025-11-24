import { Search } from 'lucide-react';
import { useSearch } from '../context/SearchContext';

const SearchInput = ({
  placeholder = 'Search any tool…',
  className = '',
  autoFocus = false,
}) => {
  const { query, setQuery } = useSearch();

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-700 shadow-sm transition focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-200 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 ${className}`}
    >
      <Search size={18} className="text-slate-400" />
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
        autoFocus={autoFocus}
      />
      {query ? (
        <button
          type="button"
          className="text-xs font-medium text-slate-500 underline underline-offset-4 hover:text-brand-600 dark:text-slate-300"
          onClick={() => setQuery('')}
        >
          Clear
        </button>
      ) : null}
    </div>
  );
};

export default SearchInput;



import { Link, useParams } from 'react-router-dom';
import ToolCard from '../components/ToolCard';
import { categories, tools } from '../data/toolData';
import { useSearch } from '../context/SearchContext';
import SearchInput from '../components/SearchInput';

const CategoryPage = () => {
  const { categoryId } = useParams();
  const category = categories.find((item) => item.id === categoryId);
  const { query } = useSearch();

  if (!category) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50/80 p-8 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100">
        <p className="font-semibold">Category not found.</p>
        <Link to="/" className="mt-2 inline-flex text-sm font-semibold text-rose-700 underline underline-offset-4">
          Go back home
        </Link>
      </div>
    );
  }

  const filtered = tools.filter(
    (tool) =>
      tool.categories.includes(category.id) &&
      (`${tool.name} ${tool.description}`.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const Icon = category.icon;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center gap-4">
          <div className={`rounded-2xl bg-gradient-to-r ${category.gradient} p-4 text-white`}>
            {Icon ? <Icon size={28} /> : null}
          </div>
          <div>
            <p className="text-sm uppercase tracking-widest text-slate-500">Category</p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">{category.name}</h1>
            <p className="text-slate-600 dark:text-slate-300">{category.description}</p>
          </div>
        </div>
        <SearchInput placeholder={`Search within ${category.name}`} />
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Showing {filtered.length} {filtered.length === 1 ? 'tool' : 'tools'}.
        </p>
      </div>

      {filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
          No tools match your search.
        </p>
      )}
    </div>
  );
};

export default CategoryPage;


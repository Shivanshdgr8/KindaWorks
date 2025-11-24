import { Link } from 'react-router-dom';
import SearchInput from '../components/SearchInput';
import ToolCard from '../components/ToolCard';
import { categories, tools } from '../data/toolData';
import { useSearch } from '../context/SearchContext';

const filterTools = (query) => {
  if (!query.trim()) return tools;
  const normalized = query.trim().toLowerCase();
  return tools.filter((tool) => {
    const haystack = `${tool.name} ${tool.description}`.toLowerCase();
    return haystack.includes(normalized);
  });
};

const Home = () => {
  const { query } = useSearch();
  const visibleTools = filterTools(query);

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-600 via-indigo-600 to-purple-600 px-6 py-12 text-white shadow-xl">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 text-center">
          <p className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium backdrop-blur">
            ⚡ KindaWorks Utility Tools
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
            Save time with 40+ smart tools for work, creativity, and code.
          </h1>
          <p className="text-lg text-white/80">
            Run image, PDF, converter, text, calculator, and developer workflows directly in your browser.
            Everything is private by default—no uploads, no tracking.
          </p>
          <div className="mx-auto w-full max-w-2xl">
            <SearchInput placeholder="Search any tool…" autoFocus />
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-sm">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/category/${category.id}`}
                className="rounded-full border border-white/20 px-4 py-1 font-medium text-white/90 transition hover:bg-white/20"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {categories.map((category) => {
        const categoryTools = visibleTools.filter((tool) =>
          tool.categories.includes(category.id),
        );
        if (!categoryTools.length) return null;
        const Icon = category.icon;

        return (
          <section
            key={category.id}
            className="rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className={`rounded-2xl bg-gradient-to-r ${category.gradient} p-3 text-white`}>
                    {Icon ? <Icon size={24} /> : null}
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                      {category.name}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-300">{category.description}</p>
                  </div>
                </div>
              </div>
              <Link
                to={`/category/${category.id}`}
                className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
              >
                View all →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {categoryTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default Home;


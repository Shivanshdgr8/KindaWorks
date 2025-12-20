import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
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
  const [activeCategory, setActiveCategory] = useState('all');

  const displayedCategories = activeCategory === 'all'
    ? categories
    : categories.filter(c => c.id === activeCategory);

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[40px] bg-slate-900 px-6 py-20 text-center text-white shadow-2xl sm:px-12 sm:py-24">
        {/* Abstract Background Effects */}
        <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-indigo-500/30 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 translate-x-1/3 translate-y-1/3 h-[500px] w-[500px] rounded-full bg-fuchsia-500/20 blur-[120px] pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-4xl flex flex-col items-center gap-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-indigo-300 backdrop-blur-md">
            <Sparkles size={16} className="text-amber-400" />
            <span>The Ultimate Developer & Utility Toolkit</span>
          </div>

          <h1 className="font-display text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
            Everything you need,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-400">
              directly in your browser.
            </span>
          </h1>

          <p className="max-w-2xl text-lg text-slate-300 sm:text-xl leading-relaxed">
            Privacy-first tools for developers, designers, and students.
            No server uploads, no tracking, just instant results.
          </p>

          <div className="w-full max-w-xl relative group mt-4">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-500 opacity-30 blur group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-2xl p-2 ring-1 ring-white/10 shadow-2xl">
              <SearchInput placeholder="Search for PDF, Image, or Code tools..." autoFocus />
            </div>
          </div>

          {/* Quick Categories Filter within Hero */}
          <div className="flex flex-wrap justify-center gap-2 pt-8">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeCategory === 'all'
                  ? 'bg-white text-slate-900 shadow-lg shadow-white/10'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
            >
              All Tools
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeCategory === cat.id
                    ? 'bg-white text-slate-900 border-transparent shadow-lg shadow-white/10'
                    : 'bg-white/5 text-slate-300 border border-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <div className="space-y-16">
        {displayedCategories.map((category) => {
          const categoryTools = visibleTools.filter((tool) =>
            tool.categories.includes(category.id),
          );
          if (!categoryTools.length) return null;
          const Icon = category.icon;

          return (
            <section key={category.id} id={category.id} className="scroll-mt-24 animate-fade-in-up">
              <div className="mb-8 flex items-end justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${category.gradient} text-white shadow-lg`}>
                    {Icon ? <Icon size={28} /> : <Search size={28} />}
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                      {category.name}
                    </h2>
                    <p className="mt-1 text-slate-500 dark:text-slate-400 max-w-md">{category.description}</p>
                  </div>
                </div>
                <Link
                  to={`/category/${category.id}`}
                  className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-500 dark:text-brand-400 group"
                >
                  Explore Category <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {categoryTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} className="h-full" />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default Home;

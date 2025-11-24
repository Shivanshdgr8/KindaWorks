import { Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { categories, tools } from '../data/toolData';
import { toolRegistry } from '../tools/toolRegistry';

const ToolPage = () => {
  const { toolId } = useParams();
  const tool = tools.find((item) => item.id === toolId);

  if (!tool) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50/80 p-10 text-center text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100">
        <p className="text-xl font-semibold">Tool not found.</p>
        <Link to="/" className="mt-4 inline-flex text-sm font-semibold text-rose-700 underline underline-offset-4">
          Back to home
        </Link>
      </div>
    );
  }

  const ToolComponent = toolRegistry[toolId];
  const categoryLabels = tool.categories
    .map((categoryId) => categories.find((cat) => cat.id === categoryId)?.name)
    .filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-start gap-4">
          <Link
            to={`/category/${tool.categories[0]}`}
            className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            ← Back to {tool.categories.length > 1 ? 'categories' : 'category'}
          </Link>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500">Tool</p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">{tool.name}</h1>
            <p className="text-slate-600 dark:text-slate-300">{tool.description}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {categoryLabels.map((label) => (
                <span key={label} className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-300">
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-100 bg-white/95 p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/80">
        {ToolComponent ? (
          <Suspense
            fallback={
              <div className="flex flex-col items-center gap-3 py-16 text-slate-500">
                <Loader2 className="animate-spin" size={32} />
                Loading {tool.name}…
              </div>
            }
          >
            <ToolComponent tool={tool} />
          </Suspense>
        ) : (
          <div className="text-center text-slate-500">Tool coming soon.</div>
        )}
      </div>
    </div>
  );
};

export default ToolPage;


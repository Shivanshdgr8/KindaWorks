import { Link } from 'react-router-dom';

const ToolCard = ({ tool }) => {
  const Icon = tool.icon;

  return (
    <Link
      to={`/tools/${tool.id}`}
      className="group block rounded-2xl border border-slate-100 bg-white/90 p-5 shadow-card transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/80"
    >
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-brand-50 p-3 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-200 dark:ring-brand-500/20">
          {Icon ? <Icon size={24} /> : null}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 transition group-hover:text-brand-600 dark:text-white">
            {tool.name}
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tool.description}</p>
        </div>
      </div>
      <div className="mt-4 inline-flex items-center text-sm font-medium text-brand-600 transition group-hover:gap-2 dark:text-brand-300">
        Open tool
        <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
          →
        </span>
      </div>
    </Link>
  );
};

export default ToolCard;



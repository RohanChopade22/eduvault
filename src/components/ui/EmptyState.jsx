import { SearchX } from "lucide-react";

export default function EmptyState({ title = "No results found", message = "Try changing filters or search terms." }) {
  return (
    <div className="panel flex min-h-52 flex-col items-center justify-center p-8 text-center">
      <SearchX className="mb-3 h-9 w-9 text-slate-400" aria-hidden="true" />
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">{message}</p>
    </div>
  );
}


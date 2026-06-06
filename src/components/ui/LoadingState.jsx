import { Loader2 } from "lucide-react";

export default function LoadingState({ label = "Loading" }) {
  return (
    <div className="flex min-h-48 items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}


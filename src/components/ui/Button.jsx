import { Loader2 } from "lucide-react";
import { classNames } from "../../utils/format.js";

const variants = {
  primary: "bg-vault-700 text-white hover:bg-vault-900 focus:ring-vault-200",
  secondary:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800",
  ghost: "text-slate-700 hover:bg-slate-100 focus:ring-slate-200 dark:text-slate-100 dark:hover:bg-slate-800",
  danger: "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-200"
};

export default function Button({ children, className, variant = "primary", loading = false, ...props }) {
  return (
    <button
      className={classNames(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}


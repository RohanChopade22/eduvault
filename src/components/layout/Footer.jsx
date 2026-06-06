import { Link } from "react-router-dom";
import { site } from "../../config/site.js";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-slate-600 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} {site.name}. Built for engineering students.</p>
        <div className="flex gap-4">
          <Link to="/notes" className="hover:text-vault-700">Notes</Link>
          <Link to="/papers" className="hover:text-vault-700">Papers</Link>
          <Link to="/premium" className="hover:text-vault-700">Premium</Link>
        </div>
      </div>
    </footer>
  );
}


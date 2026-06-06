import { ArrowRight, BookOpen, Download, GraduationCap, Search, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import Seo from "../components/Seo.jsx";
import Button from "../components/ui/Button.jsx";

const highlights = [
  { label: "Branch-wise Notes", icon: BookOpen },
  { label: "Previous Year Papers", icon: GraduationCap },
  { label: "Fast PDF Downloads", icon: Download },
  { label: "Premium Materials", icon: ShieldCheck }
];

export default function Home() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    navigate(`/notes?search=${encodeURIComponent(search.trim())}`);
  }

  return (
    <>
      <Seo path="/" />
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="page-shell grid min-h-[calc(100vh-9rem)] items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-vault-700 dark:text-vault-100">SPPU and Indian universities</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
              EduVault
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Notes, previous year question papers, important questions, and premium study materials organized for engineering students from first year to final year.
            </p>
            <form onSubmit={submit} className="mt-7 flex max-w-2xl flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input className="field min-h-12 pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search subject, branch, or semester" />
              </div>
              <Button type="submit" className="min-h-12">
                Search Notes
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map(({ label, icon: Icon }) => (
              <Link key={label} to={label.includes("Papers") ? "/papers" : "/notes"} className="panel p-5 transition hover:-translate-y-1 hover:border-vault-300">
                <Icon className="h-7 w-7 text-vault-700 dark:text-vault-100" />
                <h2 className="mt-5 text-xl font-bold text-slate-950 dark:text-white">{label}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  Filter by university, branch, semester, subject, and year with clean PDF viewing.
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}


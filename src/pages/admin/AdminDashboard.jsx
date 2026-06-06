import { BookOpen, CreditCard, Download, FileText, Users } from "lucide-react";
import { useEffect, useState } from "react";
import AdminNav from "../../components/admin/AdminNav.jsx";
import Seo from "../../components/Seo.jsx";
import LoadingState from "../../components/ui/LoadingState.jsx";
import { fetchAdminStats } from "../../services/contentService.js";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchAdminStats().then(setStats);
  }, []);

  const cards = stats
    ? [
        { label: "Users", value: stats.users, icon: Users },
        { label: "Notes", value: stats.notes, icon: BookOpen },
        { label: "Question Papers", value: stats.papers, icon: FileText },
        { label: "Payments", value: stats.payments, icon: CreditCard },
        { label: "Downloads", value: stats.downloads, icon: Download }
      ]
    : [];

  return (
    <section className="page-shell">
      <Seo title="Admin Dashboard" path="/admin" />
      <AdminNav />
      <h1 className="text-3xl font-black text-slate-950 dark:text-white">Admin Dashboard</h1>
      {stats ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(({ label, value, icon: Icon }) => (
            <article key={label} className="panel p-5">
              <Icon className="h-6 w-6 text-vault-700 dark:text-vault-100" />
              <p className="mt-4 text-3xl font-black text-slate-950 dark:text-white">{value}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{label}</p>
            </article>
          ))}
        </div>
      ) : (
        <LoadingState label="Loading analytics" />
      )}
    </section>
  );
}


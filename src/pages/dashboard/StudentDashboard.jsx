import { Bookmark, Crown, Download, History } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
import LoadingState from "../../components/ui/LoadingState.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { fetchDashboard } from "../../services/contentService.js";
import { formatDate } from "../../utils/format.js";

function ActivityList({ title, items, empty }) {
  return (
    <section className="panel p-5">
      <h2 className="text-lg font-bold text-slate-950 dark:text-white">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.length ? (
          items.map((item) => (
            <div key={item.id} className="rounded-md border border-slate-200 p-3 dark:border-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{formatDate(item.downloadedAt || item.savedAt || item.transactionDate)}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-300">{empty}</p>
        )}
      </div>
    </section>
  );
}

export default function StudentDashboard() {
  const { currentUser, profile, isPremium } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchDashboard(currentUser.uid)
      .then((result) => active && setData(result))
      .catch((err) => {
        console.warn("Dashboard Firestore read failed.", err);
        if (active) {
          setError("Firestore dashboard data is unavailable. Authentication is working, but Firestore needs to be created, reachable, and protected by the deployed rules.");
          setData({ downloads: [], saved: [], payments: [] });
        }
      });
    return () => {
      active = false;
    };
  }, [currentUser.uid]);

  if (!data) return <LoadingState label="Loading dashboard" />;

  const stats = [
    { label: "Downloads", value: data.downloads.length, icon: Download },
    { label: "Saved Notes", value: data.saved.length, icon: Bookmark },
    { label: "Payments", value: data.payments.length, icon: History },
    { label: "Membership", value: isPremium ? "Premium" : "Free", icon: Crown }
  ];

  return (
    <section className="page-shell">
      <Seo title="Student Dashboard" path="/dashboard" />
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white">Welcome, {profile?.name}</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Continue from saved notes, recent downloads, and premium status.</p>
          {profile?.firestoreError && (
            <p className="mt-3 rounded-md bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/20 dark:text-amber-100">
              {profile.firestoreError}
            </p>
          )}
        </div>
        {!isPremium && (
          <Link to="/premium">
            <Button>Upgrade Premium</Button>
          </Link>
        )}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="panel p-5">
            <Icon className="h-6 w-6 text-vault-700 dark:text-vault-100" />
            <p className="mt-4 text-2xl font-black text-slate-950 dark:text-white">{value}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{label}</p>
          </div>
        ))}
      </div>

      {error && <p className="mt-5 rounded-md bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/20 dark:text-amber-100">{error}</p>}

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ActivityList title="Download History" items={data.downloads} empty="Downloaded PDFs will appear here." />
        <ActivityList title="Saved Notes" items={data.saved} empty="Save notes from the notes section to find them here." />
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ContentCard from "../../components/content/ContentCard.jsx";
import ContentFilters from "../../components/content/ContentFilters.jsx";
import PdfViewer from "../../components/content/PdfViewer.jsx";
import AdSlot from "../../components/ads/AdSlot.jsx";
import Seo from "../../components/Seo.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import LoadingState from "../../components/ui/LoadingState.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { fetchContent } from "../../services/contentService.js";

export default function NotesPage() {
  const [params] = useSearchParams();
  const { isPremium } = useAuth();
  const [filters, setFilters] = useState({
    search: params.get("search") || "",
    university: "",
    branch: "",
    semester: "",
    subject: ""
  });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewer, setViewer] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchContent({ type: "note", filters, canAccessPremium: isPremium })
      .then((items) => active && setRows(items))
      .catch((err) => {
        console.warn("Notes Firestore read failed.", err);
        if (active) {
          setRows([]);
          setError("Notes are unavailable because Firestore is not reachable or the required rules/indexes are not deployed.");
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [filters, isPremium]);

  return (
    <section className="page-shell">
      <Seo title="Engineering Notes" path="/notes" />
      <div className="mb-5">
        <h1 className="text-3xl font-black text-slate-950 dark:text-white">Engineering Notes</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Filter notes by branch, year, semester, subject, and university.</p>
      </div>
      <ContentFilters filters={filters} setFilters={setFilters} type="note" />
      <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_CONTENT} className="my-5 min-h-24" />
      {error && <p className="mt-5 rounded-md bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/20 dark:text-amber-100">{error}</p>}
      {loading ? (
        <LoadingState label="Loading notes" />
      ) : rows.length ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((item) => (
            <ContentCard key={item.id} item={item} type="note" onOpen={setViewer} />
          ))}
        </div>
      ) : (
        <div className="mt-5">
          <EmptyState title="No notes found" />
        </div>
      )}
      <PdfViewer title={viewer?.title} url={viewer?.url} onClose={() => setViewer(null)} />
    </section>
  );
}

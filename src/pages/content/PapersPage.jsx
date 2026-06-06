import { useEffect, useState } from "react";
import ContentCard from "../../components/content/ContentCard.jsx";
import ContentFilters from "../../components/content/ContentFilters.jsx";
import PdfViewer from "../../components/content/PdfViewer.jsx";
import AdSlot from "../../components/ads/AdSlot.jsx";
import Seo from "../../components/Seo.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import LoadingState from "../../components/ui/LoadingState.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { fetchContent } from "../../services/contentService.js";

export default function PapersPage() {
  const { isPremium } = useAuth();
  const [filters, setFilters] = useState({ search: "", university: "", branch: "", semester: "", subject: "", examYear: "" });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewer, setViewer] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchContent({ type: "paper", filters, canAccessPremium: isPremium })
      .then((items) => active && setRows(items))
      .catch((err) => {
        console.warn("Papers Firestore read failed.", err);
        if (active) {
          setRows([]);
          setError("Question papers are unavailable because Firestore is not reachable or the required rules/indexes are not deployed.");
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [filters, isPremium]);

  return (
    <section className="page-shell">
      <Seo title="Previous Year Question Papers" path="/papers" />
      <div className="mb-5">
        <h1 className="text-3xl font-black text-slate-950 dark:text-white">Previous Year Papers</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Search and download university exam papers by subject, semester, and year.</p>
      </div>
      <ContentFilters filters={filters} setFilters={setFilters} type="paper" />
      <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_CONTENT} className="my-5 min-h-24" />
      {error && <p className="mt-5 rounded-md bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/20 dark:text-amber-100">{error}</p>}
      {loading ? (
        <LoadingState label="Loading papers" />
      ) : rows.length ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((item) => (
            <ContentCard key={item.id} item={item} type="paper" onOpen={setViewer} />
          ))}
        </div>
      ) : (
        <div className="mt-5">
          <EmptyState title="No question papers found" />
        </div>
      )}
      <PdfViewer title={viewer?.title} url={viewer?.url} onClose={() => setViewer(null)} />
    </section>
  );
}

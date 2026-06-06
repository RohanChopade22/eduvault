import { Download, Eye, Lock, Save, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { formatDate } from "../../utils/format.js";
import { recordDownload, recordView, resolvePdfUrl, saveNote } from "../../services/contentService.js";
import Button from "../ui/Button.jsx";

export default function ContentCard({ item, type, onOpen }) {
  const { currentUser, isPremium } = useAuth();
  const [busy, setBusy] = useState("");
  const locked = item.premiumOnly && !isPremium;

  async function openPdf() {
  if (locked) return;
  setBusy("view");

  try {
    const url = item.url || (item.storagePath ? await resolvePdfUrl(item.storagePath) : null);

    if (!url) {
      alert("No PDF URL found for this document.");
      return;
    }

    await recordView({ content: item, type });
    onOpen({ title: item.title, url });
  } catch (error) {
    console.error("Open PDF failed:", error);
    alert("Unable to open PDF.");
  } finally {
    setBusy("");
  }
}

async function downloadPdf() {
  if (locked) return;
  setBusy("download");

  try {
    const url = item.url || (item.storagePath ? await resolvePdfUrl(item.storagePath) : null);

    if (!url) {
      alert("No PDF URL found for this document.");
      return;
    }

    if (currentUser) {
      await recordDownload({
        userId: currentUser.uid,
        content: item,
        type
      });
    }

    window.open(url, "_blank", "noopener,noreferrer");
  } catch (error) {
    console.error("Download PDF failed:", error);
    alert("Unable to download PDF.");
  } finally {
    setBusy("");
  }
}

  async function saveCurrentNote() {
    if (!currentUser || type !== "note") return;
    setBusy("save");
    try {
      await saveNote({ userId: currentUser.uid, note: item });
    } finally {
      setBusy("");
    }
  }

  return (
    <article className="panel flex h-full flex-col p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-vault-700 dark:text-vault-100">
            {item.university} · Sem {item.semester}
          </p>
          <h2 className="mt-2 line-clamp-2 text-lg font-bold text-slate-950 dark:text-white">{item.title}</h2>
        </div>
        {item.premiumOnly && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-100">
            <Sparkles className="h-3.5 w-3.5" />
            Premium
          </span>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600 dark:text-slate-300">
        <div>
          <dt className="font-semibold text-slate-800 dark:text-slate-100">Subject</dt>
          <dd>{item.subject}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800 dark:text-slate-100">Branch</dt>
          <dd>{item.branch}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800 dark:text-slate-100">{type === "paper" ? "Exam Year" : "Uploaded"}</dt>
          <dd>{type === "paper" ? item.examYear : formatDate(item.uploadedDate)}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800 dark:text-slate-100">Downloads</dt>
          <dd>{item.downloads || 0}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {locked ? (
          <Link
            to="/premium"
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white dark:bg-vault-600"
          >
            <Lock className="h-4 w-4" />
            Unlock
          </Link>
        ) : (
          <>
            <Button variant="primary" onClick={openPdf} loading={busy === "view"} className="flex-1">
              <Eye className="h-4 w-4" />
              View
            </Button>
            <Button variant="secondary" onClick={downloadPdf} loading={busy === "download"}>
              <Download className="h-4 w-4" />
              PDF
            </Button>
            {type === "note" && currentUser && (
              <Button variant="ghost" onClick={saveCurrentNote} loading={busy === "save"} aria-label="Save note">
                <Save className="h-4 w-4" />
              </Button>
            )}
          </>
        )}
      </div>
    </article>
  );
}


import { Edit3, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import AdminNav from "../../components/admin/AdminNav.jsx";
import Seo from "../../components/Seo.jsx";
import Button from "../../components/ui/Button.jsx";
import LoadingState from "../../components/ui/LoadingState.jsx";
import { deleteContent, fetchAdminRows, updateContent } from "../../services/contentService.js";

function EditPanel({ item, type, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: item.title || "",
    subject: item.subject || "",
    branch: item.branch || "",
    semester: item.semester || 1,
    university: item.university || "SPPU",
    year: item.year || "FE",
    examYear: item.examYear || new Date().getFullYear(),
    premiumOnly: Boolean(item.premiumOnly),
    tags: (item.tags || []).join(", ")
  });
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await updateContent({ type, id: item.id, metadata: form });
      onSaved();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 p-3">
      <form onSubmit={submit} className="mx-auto mt-10 max-w-2xl rounded-lg bg-white p-6 shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black">Edit content</h2>
          <Button type="button" variant="ghost" onClick={onClose}><X className="h-4 w-4" /></Button>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {["title", "subject", "branch", "university"].map((key) => (
            <label key={key}>
              <span className="label capitalize">{key}</span>
              <input className="field mt-1" value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} required />
            </label>
          ))}
          <label>
            <span className="label">Semester</span>
            <input className="field mt-1" type="number" min="1" max="8" value={form.semester} onChange={(event) => setForm({ ...form, semester: event.target.value })} />
          </label>
          <label>
            <span className="label">{type === "paper" ? "Exam Year" : "Academic Year"}</span>
            <input className="field mt-1" value={type === "paper" ? form.examYear : form.year} onChange={(event) => setForm({ ...form, [type === "paper" ? "examYear" : "year"]: event.target.value })} />
          </label>
          <label className="md:col-span-2">
            <span className="label">Tags</span>
            <input className="field mt-1" value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} />
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.premiumOnly} onChange={(event) => setForm({ ...form, premiumOnly: event.target.checked })} />
            <span className="text-sm font-semibold">Premium only</span>
          </label>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Save changes</Button>
        </div>
      </form>
    </div>
  );
}

export default function AdminContent() {
  const [tab, setTab] = useState("note");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  async function load() {
    setLoading(true);
    const collectionName = tab === "note" ? "notes" : "questionPapers";
    const sortField = tab === "note" ? "uploadedDate" : "examYear";
    const items = await fetchAdminRows(collectionName, sortField, 80);
    setRows(items);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [tab]);

  async function remove(item) {
    const confirmed = window.confirm(`Delete ${item.title}?`);
    if (!confirmed) return;
    await deleteContent({ type: tab, id: item.id, storagePath: item.storagePath });
    await load();
  }

  return (
    <section className="page-shell">
      <Seo title="Manage Content" path="/admin/content" />
      <AdminNav />
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-3xl font-black text-slate-950 dark:text-white">Manage Content</h1>
        <div className="inline-flex rounded-md border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          <button onClick={() => setTab("note")} className={`rounded px-3 py-2 text-sm font-semibold ${tab === "note" ? "bg-vault-700 text-white" : ""}`}>Notes</button>
          <button onClick={() => setTab("paper")} className={`rounded px-3 py-2 text-sm font-semibold ${tab === "paper" ? "bg-vault-700 text-white" : ""}`}>Papers</button>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading content" />
      ) : (
        <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-left dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Sem</th>
                  <th className="px-4 py-3">Premium</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold">{item.title}</td>
                    <td className="px-4 py-3">{item.subject}</td>
                    <td className="px-4 py-3">{item.branch}</td>
                    <td className="px-4 py-3">{item.semester}</td>
                    <td className="px-4 py-3">{item.premiumOnly ? "Yes" : "No"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setEditing(item)} aria-label="Edit content"><Edit3 className="h-4 w-4" /></Button>
                        <Button variant="danger" onClick={() => remove(item)} aria-label="Delete content"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {editing && <EditPanel item={editing} type={tab} onClose={() => setEditing(null)} onSaved={load} />}
    </section>
  );
}


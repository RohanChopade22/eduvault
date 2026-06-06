import { UploadCloud } from "lucide-react";
import { useState } from "react";
import AdminNav from "../../components/admin/AdminNav.jsx";
import Seo from "../../components/Seo.jsx";
import Button from "../../components/ui/Button.jsx";
import { branches, semesters, subjects, universities } from "../../data/taxonomy.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { uploadContent } from "../../services/contentService.js";

const initial = {
  contentType: "note",
  title: "",
  subject: "",
  subjectCode: "",
  semester: "1",
  year: "FE",
  branch: "",
  university: "SPPU",
  examYear: new Date().getFullYear(),
  premiumOnly: false,
  tags: ""
};

export default function AdminUpload() {
  const { currentUser } = useAuth();
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!file || file.type !== "application/pdf") {
      setMessage("Upload a valid PDF file.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      await uploadContent({
        file,
        contentType: form.contentType,
        adminUserId: currentUser.uid,
        metadata: {
          title: form.title,
          subject: form.subject,
          subjectCode: form.subjectCode,
          semester: form.semester,
          year: form.year,
          branch: form.branch,
          university: form.university,
          examYear: form.examYear,
          premiumOnly: form.premiumOnly,
          tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
        }
      });
      setForm(initial);
      setFile(null);
      setMessage("Content uploaded successfully.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-shell">
      <Seo title="Upload Content" path="/admin/upload" />
      <AdminNav />
      <div className="panel p-6">
        <h1 className="text-2xl font-black text-slate-950 dark:text-white">Upload Notes or Question Papers</h1>
        <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
          <label>
            <span className="label">Content Type</span>
            <select className="field mt-1" value={form.contentType} onChange={(event) => update("contentType", event.target.value)}>
              <option value="note">Note</option>
              <option value="paper">Question Paper</option>
            </select>
          </label>
          <label>
            <span className="label">Title</span>
            <input className="field mt-1" value={form.title} onChange={(event) => update("title", event.target.value)} required />
          </label>
          <label>
            <span className="label">Subject</span>
            <select className="field mt-1" value={form.subject} onChange={(event) => update("subject", event.target.value)} required>
              <option value="">Select subject</option>
              {subjects.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Subject Code</span>
            <input className="field mt-1" value={form.subjectCode} onChange={(event) => update("subjectCode", event.target.value)} />
          </label>
          <label>
            <span className="label">University</span>
            <select className="field mt-1" value={form.university} onChange={(event) => update("university", event.target.value)}>
              {universities.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Branch</span>
            <select className="field mt-1" value={form.branch} onChange={(event) => update("branch", event.target.value)} required>
              <option value="">Select branch</option>
              {branches.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Semester</span>
            <select className="field mt-1" value={form.semester} onChange={(event) => update("semester", event.target.value)}>
              {semesters.map((item) => <option key={item} value={item}>Sem {item}</option>)}
            </select>
          </label>
          <label>
            <span className="label">{form.contentType === "paper" ? "Exam Year" : "Academic Year"}</span>
            {form.contentType === "paper" ? (
              <input className="field mt-1" type="number" value={form.examYear} onChange={(event) => update("examYear", event.target.value)} required />
            ) : (
              <select className="field mt-1" value={form.year} onChange={(event) => update("year", event.target.value)}>
                <option value="FE">FE</option>
                <option value="SE">SE</option>
                <option value="TE">TE</option>
                <option value="BE">BE</option>
              </select>
            )}
          </label>
          <label className="md:col-span-2">
            <span className="label">Tags</span>
            <input className="field mt-1" value={form.tags} onChange={(event) => update("tags", event.target.value)} placeholder="important, unit 1, mcq" />
          </label>
          <label className="flex items-center gap-2 rounded-md border border-slate-200 p-3 dark:border-slate-800">
            <input type="checkbox" checked={form.premiumOnly} onChange={(event) => update("premiumOnly", event.target.checked)} />
            <span className="text-sm font-semibold">Premium only</span>
          </label>
          <label>
            <span className="label">PDF File</span>
            <input className="field mt-1" type="file" accept="application/pdf" onChange={(event) => setFile(event.target.files?.[0] || null)} required />
          </label>
          {message && <p className="md:col-span-2 rounded-md bg-vault-50 p-3 text-sm text-vault-900 dark:bg-vault-900 dark:text-vault-50">{message}</p>}
          <div className="md:col-span-2">
            <Button type="submit" loading={loading}>
              <UploadCloud className="h-4 w-4" />
              Upload Content
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}


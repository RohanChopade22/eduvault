import { Search } from "lucide-react";
import { branches, semesters, subjects, universities } from "../../data/taxonomy.js";

export default function ContentFilters({ filters, setFilters, type }) {
  function update(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="panel p-4">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
        <label className="lg:col-span-2">
          <span className="label">Search</span>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              className="field pl-9"
              value={filters.search}
              onChange={(event) => update("search", event.target.value)}
              placeholder={`Search ${type === "paper" ? "papers" : "notes"}`}
            />
          </div>
        </label>

        <label>
          <span className="label">University</span>
          <select className="field mt-1" value={filters.university} onChange={(event) => update("university", event.target.value)}>
            <option value="">All</option>
            {universities.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Branch</span>
          <select className="field mt-1" value={filters.branch} onChange={(event) => update("branch", event.target.value)}>
            <option value="">All</option>
            {branches.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Semester</span>
          <select className="field mt-1" value={filters.semester} onChange={(event) => update("semester", event.target.value)}>
            <option value="">All</option>
            {semesters.map((item) => (
              <option key={item} value={item}>
                Sem {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Subject</span>
          <select className="field mt-1" value={filters.subject} onChange={(event) => update("subject", event.target.value)}>
            <option value="">All</option>
            {subjects.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        {type === "paper" && (
          <label>
            <span className="label">Exam Year</span>
            <input
              className="field mt-1"
              type="number"
              min="2000"
              max="2035"
              value={filters.examYear}
              onChange={(event) => update("examYear", event.target.value)}
              placeholder="2025"
            />
          </label>
        )}
      </div>
    </section>
  );
}


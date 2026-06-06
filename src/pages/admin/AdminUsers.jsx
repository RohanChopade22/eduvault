import { useEffect, useState } from "react";
import AdminNav from "../../components/admin/AdminNav.jsx";
import Seo from "../../components/Seo.jsx";
import LoadingState from "../../components/ui/LoadingState.jsx";
import { fetchAdminRows } from "../../services/contentService.js";
import { formatDate } from "../../utils/format.js";

export default function AdminUsers() {
  const [rows, setRows] = useState(null);

  useEffect(() => {
    fetchAdminRows("users", "joinedDate", 100).then(setRows);
  }, []);

  return (
    <section className="page-shell">
      <Seo title="Manage Users" path="/admin/users" />
      <AdminNav />
      <h1 className="text-3xl font-black text-slate-950 dark:text-white">Users</h1>
      {!rows ? (
        <LoadingState label="Loading users" />
      ) : (
        <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-left dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Premium</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold">{item.name}</td>
                    <td className="px-4 py-3">{item.email}</td>
                    <td className="px-4 py-3">{item.role}</td>
                    <td className="px-4 py-3">{item.premiumStatus}</td>
                    <td className="px-4 py-3">{formatDate(item.joinedDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}


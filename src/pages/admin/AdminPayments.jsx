import { useEffect, useState } from "react";
import AdminNav from "../../components/admin/AdminNav.jsx";
import Seo from "../../components/Seo.jsx";
import LoadingState from "../../components/ui/LoadingState.jsx";
import { fetchAdminRows } from "../../services/contentService.js";
import { currency, formatDate } from "../../utils/format.js";

export default function AdminPayments() {
  const [rows, setRows] = useState(null);

  useEffect(() => {
    fetchAdminRows("payments", "transactionDate", 100).then(setRows);
  }, []);

  return (
    <section className="page-shell">
      <Seo title="Payments" path="/admin/payments" />
      <AdminNav />
      <h1 className="text-3xl font-black text-slate-950 dark:text-white">Payments</h1>
      {!rows ? (
        <LoadingState label="Loading payments" />
      ) : (
        <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-left dark:bg-slate-950">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-mono text-xs">{item.orderId}</td>
                    <td className="px-4 py-3 font-mono text-xs">{item.userId}</td>
                    <td className="px-4 py-3">{item.planId}</td>
                    <td className="px-4 py-3">{currency((item.amount || 0) / 100)}</td>
                    <td className="px-4 py-3">{item.status}</td>
                    <td className="px-4 py-3">{formatDate(item.transactionDate)}</td>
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


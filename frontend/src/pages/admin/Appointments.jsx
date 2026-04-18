import { useEffect, useState } from "react";
import PageHeader from "../../components/ui/PageHeader.jsx";
import SearchBar from "../../components/ui/SearchBar.jsx";
import StatusChip from "../../components/ui/StatusChip.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import SortHeader from "../../components/ui/SortHeader.jsx";
import { listAppointments } from "../../services/appointmentApi.js";
import { extractError } from "../../services/api.js";
import useDebounced from "../../utils/useDebounced.js";

const STATUSES = ["all", "pending", "approved", "rejected", "completed", "cancelled"];

export default function AdminAppointments() {
  const [q, setQ] = useState("");
  const debouncedQ = useDebounced(q, 350);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sort, setSort] = useState("-createdAt");

  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listAppointments({
        paginated: true,
        page,
        limit,
        sort,
        status: status === "all" ? undefined : status,
      });
      setData(res);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, sort, status]);

  useEffect(() => {
    setPage(1);
  }, [status, limit, sort]);

  // Client-side text filter within the current page (backend doesn't support patient/doctor name search yet)
  const filtered = data.items.filter(
    (a) =>
      (a.patient?.name || "").toLowerCase().includes(debouncedQ.toLowerCase()) ||
      (a.doctor?.name || "").toLowerCase().includes(debouncedQ.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="All appointments"
        subtitle="Monitor every booking across the platform"
      />

      <div className="card p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <SearchBar value={q} onChange={setQ} placeholder="Filter current page by patient/doctor" />
          <div className="flex items-center gap-2 flex-wrap">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`chip capitalize ${
                  status === s
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading && <Loader />}
        <ErrorBanner message={error} onRetry={load} />

        {!loading && !error && filtered.length === 0 && (
          <EmptyState title="No appointments found" hint="Try a different filter." />
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  <tr className="border-b border-slate-100">
                    <th className="py-3 pr-3">Patient</th>
                    <th className="py-3 pr-3">Doctor</th>
                    <th className="py-3 pr-3">Specialty</th>
                    <SortHeader label="Date" field="date" sort={sort} onSort={setSort} />
                    <th className="py-3 pr-3">Time</th>
                    <SortHeader label="Status" field="status" sort={sort} onSort={setSort} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3 font-semibold text-slate-800">
                        {a.patient?.name || "—"}
                      </td>
                      <td className="py-3 pr-3">{a.doctor?.name || "—"}</td>
                      <td className="py-3 pr-3">{a.doctor?.specialty || "—"}</td>
                      <td className="py-3 pr-3">{a.date}</td>
                      <td className="py-3 pr-3">{a.time}</td>
                      <td className="py-3 pr-3">
                        <StatusChip status={a.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page || page}
              pages={data.pages}
              total={data.total}
              limit={data.limit || limit}
              onPage={setPage}
              onLimit={setLimit}
            />
          </>
        )}
      </div>
    </>
  );
}

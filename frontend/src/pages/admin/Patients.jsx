import { useEffect, useState } from "react";
import PageHeader from "../../components/ui/PageHeader.jsx";
import SearchBar from "../../components/ui/SearchBar.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import SortHeader from "../../components/ui/SortHeader.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { listUsers } from "../../services/userApi.js";
import { extractError } from "../../services/api.js";
import useDebounced from "../../utils/useDebounced.js";

export default function AdminPatients() {
  const [q, setQ] = useState("");
  const debouncedQ = useDebounced(q, 350);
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
      const res = await listUsers({
        role: "patient",
        q: debouncedQ || undefined,
        paginated: true,
        page,
        limit,
        sort,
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
  }, [debouncedQ, page, limit, sort]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQ, limit, sort]);

  return (
    <>
      <PageHeader title="Patients" subtitle="Registered patient directory" />

      <div className="card p-4 md:p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <SearchBar value={q} onChange={setQ} placeholder="Search patients by name or email" />
          <div className="text-sm text-slate-500">
            {data.total} record{data.total !== 1 && "s"}
          </div>
        </div>

        {loading && <Loader />}
        <ErrorBanner message={error} onRetry={load} />

        {!loading && !error && data.items.length === 0 && (
          <EmptyState
            title="No patients found"
            hint={q ? "Try a different search." : "New registrations will appear here."}
          />
        )}

        {!loading && !error && data.items.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  <tr className="border-b border-slate-100">
                    <SortHeader label="Patient" field="name" sort={sort} onSort={setSort} />
                    <SortHeader label="Email" field="email" sort={sort} onSort={setSort} />
                    <th className="py-3 pr-3">Phone</th>
                    <th className="py-3 pr-3">Age</th>
                    <th className="py-3 pr-3">Gender</th>
                    <th className="py-3 pr-3">Blood</th>
                    <SortHeader label="Joined" field="createdAt" sort={sort} onSort={setSort} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={p.name} src={p.avatar} size={36} />
                          <div className="font-semibold text-slate-800">{p.name}</div>
                        </div>
                      </td>
                      <td className="py-3 pr-3">{p.email}</td>
                      <td className="py-3 pr-3">{p.phone || "—"}</td>
                      <td className="py-3 pr-3">{p.age || "—"}</td>
                      <td className="py-3 pr-3">{p.gender || "—"}</td>
                      <td className="py-3 pr-3">
                        {p.bloodGroup ? (
                          <span className="chip bg-rose-50 text-rose-700 ring-1 ring-rose-200">
                            {p.bloodGroup}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-500">
                        {new Date(p.createdAt).toLocaleDateString()}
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

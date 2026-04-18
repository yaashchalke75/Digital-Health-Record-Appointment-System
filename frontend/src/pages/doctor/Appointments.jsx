import { useEffect, useMemo, useState } from "react";
import { FiCheck, FiX } from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import SearchBar from "../../components/ui/SearchBar.jsx";
import StatusChip from "../../components/ui/StatusChip.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import {
  listAppointments,
  updateAppointmentStatus,
} from "../../services/appointmentApi.js";
import { extractError } from "../../services/api.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function DoctorAppointments() {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listAppointments();
      setList(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      list.filter(
        (a) =>
          (status === "all" || a.status === status) &&
          (a.patient?.name || "")
            .toLowerCase()
            .includes(q.toLowerCase())
      ),
    [list, q, status]
  );

  const update = async (id, newStatus) => {
    try {
      const updated = await updateAppointmentStatus(id, { status: newStatus });
      setList((l) => l.map((a) => (a._id === id ? updated : a)));
      toast.success(`Appointment ${newStatus}`);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <>
      <PageHeader
        title="My appointments"
        subtitle="Approve, reject or track your bookings"
      />
      <div className="card p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <SearchBar value={q} onChange={setQ} placeholder="Search patient" />
          <div className="flex items-center gap-2 flex-wrap">
            {["all", "pending", "approved", "rejected", "completed", "cancelled"].map(
              (s) => (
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
              )
            )}
          </div>
        </div>

        {loading && <Loader />}
        <ErrorBanner message={error} onRetry={load} />

        {!loading && !error && filtered.length === 0 && (
          <EmptyState title="No appointments" hint="Bookings will appear here." />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((a) => (
              <div
                key={a._id}
                className="card p-5 !shadow-none border-slate-100 hover:border-brand-200 transition"
              >
                <div className="flex items-start gap-3">
                  <Avatar
                    name={a.patient?.name}
                    src={a.patient?.avatar}
                    size={44}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-800">
                      {a.patient?.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {a.date} · {a.time}
                    </div>
                  </div>
                  <StatusChip status={a.status} />
                </div>
                <p className="text-sm text-slate-600 mt-3">{a.reason}</p>

                {a.status === "pending" && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => update(a._id, "approved")}
                      className="btn bg-emerald-600 text-white hover:bg-emerald-700 flex-1"
                    >
                      <FiCheck /> Approve
                    </button>
                    <button
                      onClick={() => update(a._id, "rejected")}
                      className="btn-danger flex-1"
                    >
                      <FiX /> Reject
                    </button>
                  </div>
                )}
                {a.status === "approved" && (
                  <button
                    onClick={() => update(a._id, "completed")}
                    className="btn-primary w-full mt-4"
                  >
                    Mark as completed
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

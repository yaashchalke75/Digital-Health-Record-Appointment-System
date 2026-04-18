import { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/ui/PageHeader.jsx";
import StatusChip from "../../components/ui/StatusChip.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import {
  listAppointments,
  updateAppointmentStatus,
} from "../../services/appointmentApi.js";
import { extractError } from "../../services/api.js";
import { useToast } from "../../context/ToastContext.jsx";

const TABS = ["upcoming", "past", "all"];

export default function PatientAppointments() {
  const toast = useToast();
  const [tab, setTab] = useState("upcoming");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const filtered = useMemo(() => {
    if (tab === "upcoming")
      return list.filter((a) => ["pending", "approved"].includes(a.status));
    if (tab === "past")
      return list.filter((a) =>
        ["completed", "rejected", "cancelled"].includes(a.status)
      );
    return list;
  }, [list, tab]);

  const cancel = async (id) => {
    if (!confirm("Cancel this appointment?")) return;
    try {
      const updated = await updateAppointmentStatus(id, { status: "cancelled" });
      setList((l) => l.map((a) => (a._id === id ? updated : a)));
      toast.success("Appointment cancelled");
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <>
      <PageHeader title="My appointments" subtitle="Your booking history" />

      <div className="card p-4 md:p-5">
        <div className="flex items-center gap-2 mb-5 border-b border-slate-100 pb-2">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-semibold capitalize rounded-lg transition ${
                tab === t
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading && <Loader />}
        <ErrorBanner message={error} onRetry={load} />

        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            title={`No ${tab} appointments`}
            hint="New bookings will appear here."
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((a) => (
              <div
                key={a._id}
                className="card p-5 !shadow-none border-slate-100 hover:border-brand-200 transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {a.doctor?.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {a.doctor?.specialty}
                    </div>
                  </div>
                  <StatusChip status={a.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-slate-500">Date</div>
                    <div className="font-semibold text-slate-800">{a.date}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Time</div>
                    <div className="font-semibold text-slate-800">{a.time}</div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 mt-3">{a.reason}</p>
                {["pending", "approved"].includes(a.status) && (
                  <button
                    onClick={() => cancel(a._id)}
                    className="btn-ghost w-full mt-4 hover:!text-rose-600"
                  >
                    Cancel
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

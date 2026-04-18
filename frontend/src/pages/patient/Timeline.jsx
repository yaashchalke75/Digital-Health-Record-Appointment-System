import { useEffect, useMemo, useState } from "react";
import {
  FiActivity,
  FiHeart,
  FiDroplet,
  FiFileText,
  FiCalendar,
} from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { listAppointments } from "../../services/appointmentApi.js";
import { listMyPrescriptions } from "../../services/prescriptionApi.js";
import { listRecords } from "../../services/recordApi.js";
import { extractError } from "../../services/api.js";

const ICONS = {
  appointment: FiCalendar,
  prescription: FiActivity,
  record: FiFileText,
};

export default function PatientTimeline() {
  const { user } = useAuth();
  const [data, setData] = useState({ appts: [], rx: [], records: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [appts, rx, records] = await Promise.all([
        listAppointments(),
        listMyPrescriptions(),
        listRecords(user._id),
      ]);
      setData({ appts, rx, records });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const events = useMemo(() => {
    const items = [];
    data.appts.forEach((a) =>
      items.push({
        id: "a_" + a._id,
        type: "appointment",
        date: a.date,
        title: `Consultation — ${a.doctor?.specialty || "Doctor"}`,
        description: `${a.doctor?.name} · ${a.status} · ${a.reason}`,
      })
    );
    data.rx.forEach((r) =>
      items.push({
        id: "r_" + r._id,
        type: "prescription",
        date: r.createdAt?.slice(0, 10),
        title: `Prescription — ${r.diagnosis}`,
        description: `By ${r.doctor?.name} · ${r.medicines?.length || 0} medicines`,
      })
    );
    data.records.forEach((rec) =>
      items.push({
        id: "rec_" + rec._id,
        type: "record",
        date: rec.createdAt?.slice(0, 10),
        title: `Record uploaded — ${rec.title}`,
        description: `${rec.category}`,
      })
    );
    return items.sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [data]);

  return (
    <>
      <PageHeader
        title="Health timeline"
        subtitle="Your complete medical journey"
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && events.length === 0 && (
        <EmptyState
          title="Your timeline is empty"
          hint="Book an appointment or upload a record to begin."
        />
      )}

      {!loading && !error && events.length > 0 && (
        <div className="card p-6 max-w-3xl">
          <ol className="relative border-l-2 border-slate-100 ml-4">
            {events.map((t) => {
              const Icon = ICONS[t.type] || FiActivity;
              return (
                <li key={t.id} className="mb-8 ml-8 last:mb-0">
                  <span className="absolute -left-[22px] w-11 h-11 rounded-full grid place-items-center bg-gradient-to-br from-brand-500 to-brand-700 text-white ring-4 ring-white shadow-soft">
                    <Icon />
                  </span>
                  <div className="text-xs font-semibold text-brand-700">
                    {t.date}
                  </div>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {t.title}
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    {t.description}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </>
  );
}

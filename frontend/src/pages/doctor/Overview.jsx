import { useEffect, useMemo, useState } from "react";
import { FiCalendar, FiUsers, FiClipboard, FiStar } from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import StatusChip from "../../components/ui/StatusChip.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { listAppointments } from "../../services/appointmentApi.js";
import { listMyPrescriptions } from "../../services/prescriptionApi.js";
import { extractError } from "../../services/api.js";

export default function DoctorOverview() {
  const [data, setData] = useState({ appts: [], rx: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [appts, rx] = await Promise.all([
        listAppointments(),
        listMyPrescriptions(),
      ]);
      setData({ appts, rx });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const todayAppts = data.appts.filter((a) => a.date === today);
  const uniquePatients = new Set(data.appts.map((a) => a.patient?._id)).size;

  return (
    <>
      <PageHeader
        title="Good morning, Doctor"
        subtitle="Here's what your day looks like"
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard
              icon={FiCalendar}
              label="Today's appointments"
              value={String(todayAppts.length).padStart(2, "0")}
            />
            <StatCard
              icon={FiUsers}
              label="Unique patients"
              value={uniquePatients}
              tint="mint"
            />
            <StatCard
              icon={FiClipboard}
              label="Prescriptions issued"
              value={data.rx.length}
              tint="amber"
            />
            <StatCard
              icon={FiStar}
              label="Total bookings"
              value={data.appts.length}
              tint="violet"
            />
          </div>

          <div className="card p-5 mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="section-title">Today's schedule</h3>
              <span className="text-sm text-slate-500">
                {todayAppts.length} patient{todayAppts.length !== 1 && "s"}
              </span>
            </div>
            {todayAppts.length === 0 ? (
              <EmptyState
                title="Nothing scheduled today"
                hint="Enjoy the break — your upcoming bookings appear in Appointments."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {todayAppts.map((a) => (
                  <li key={a._id} className="py-3 flex items-center gap-4">
                    <div className="w-12 text-center">
                      <div className="text-xs text-slate-500">
                        {a.date?.slice(-2)}
                      </div>
                      <div className="text-sm font-bold text-slate-800">
                        {a.time}
                      </div>
                    </div>
                    <Avatar
                      name={a.patient?.name}
                      src={a.patient?.avatar}
                      size={40}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 truncate">
                        {a.patient?.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {a.reason}
                      </div>
                    </div>
                    <StatusChip status={a.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiCalendar,
  FiFileText,
  FiBookOpen,
  FiActivity,
  FiArrowRight,
} from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import StatusChip from "../../components/ui/StatusChip.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { listAppointments } from "../../services/appointmentApi.js";
import { listRecords } from "../../services/recordApi.js";
import { listMyPrescriptions } from "../../services/prescriptionApi.js";
import { extractError } from "../../services/api.js";

export default function PatientOverview() {
  const { user } = useAuth();
  const [data, setData] = useState({ appts: [], records: [], rx: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [appts, records, rx] = await Promise.all([
        listAppointments(),
        listRecords(user._id),
        listMyPrescriptions(),
      ]);
      setData({ appts, records, rx });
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

  const upcoming = data.appts.filter((a) =>
    ["pending", "approved"].includes(a.status)
  );

  return (
    <>
      <PageHeader
        title={`Hi, ${user?.name?.split(" ")[0] || "there"} 👋`}
        subtitle="Here's a quick summary of your health"
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard icon={FiCalendar} label="Upcoming visits" value={upcoming.length} tint="brand" />
            <StatCard icon={FiFileText} label="Records" value={data.records.length} tint="mint" />
            <StatCard icon={FiBookOpen} label="Prescriptions" value={data.rx.length} tint="amber" />
            <StatCard icon={FiActivity} label="Health score" value="86 / 100" tint="violet" />
          </div>

          <div className="grid lg:grid-cols-3 gap-5 mt-6">
            <div className="card p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <h3 className="section-title">Upcoming appointments</h3>
                <Link
                  to="/patient/appointments"
                  className="text-sm font-semibold text-brand-700 inline-flex items-center gap-1"
                >
                  View all <FiArrowRight />
                </Link>
              </div>
              {upcoming.length === 0 ? (
                <EmptyState title="No upcoming visits" hint="Book an appointment to get started." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {upcoming.map((a) => (
                    <li key={a._id} className="py-3 flex items-center gap-4">
                      <div className="w-12 text-center">
                        <div className="text-xs text-slate-500">{a.date?.slice(-2)}</div>
                        <div className="text-sm font-bold text-slate-800">{a.time}</div>
                      </div>
                      <Avatar
                        name={a.doctor?.name}
                        src={a.doctor?.avatar}
                        size={40}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-800 truncate">
                          {a.doctor?.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {a.doctor?.specialty}
                        </div>
                      </div>
                      <StatusChip status={a.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card p-5">
              <h3 className="section-title mb-3">Quick actions</h3>
              <div className="space-y-2">
                <Link
                  to="/patient/book"
                  className="flex items-center gap-3 p-3 rounded-xl bg-brand-50 hover:bg-brand-100 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-600 text-white grid place-items-center">
                    <FiCalendar />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-brand-800 text-sm">
                      Book appointment
                    </div>
                    <div className="text-xs text-brand-700/80">Find a specialist</div>
                  </div>
                  <FiArrowRight className="text-brand-700" />
                </Link>
                <Link
                  to="/patient/records"
                  className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white grid place-items-center">
                    <FiFileText />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-emerald-800 text-sm">
                      Upload record
                    </div>
                    <div className="text-xs text-emerald-700/80">Labs, scans, reports</div>
                  </div>
                  <FiArrowRight className="text-emerald-700" />
                </Link>
                <Link
                  to="/patient/prescriptions"
                  className="flex items-center gap-3 p-3 rounded-xl bg-violet-50 hover:bg-violet-100 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-violet-600 text-white grid place-items-center">
                    <FiBookOpen />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-violet-800 text-sm">
                      My prescriptions
                    </div>
                    <div className="text-xs text-violet-700/80">View all meds</div>
                  </div>
                  <FiArrowRight className="text-violet-700" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  FiUsers,
  FiUserPlus,
  FiCalendar,
  FiActivity,
} from "react-icons/fi";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import PageHeader from "../../components/ui/PageHeader.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import StatusChip from "../../components/ui/StatusChip.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { listUsers } from "../../services/userApi.js";
import { listAppointments } from "../../services/appointmentApi.js";
import { extractError } from "../../services/api.js";

export default function AdminOverview() {
  const [state, setState] = useState({ users: [], appts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [users, appts] = await Promise.all([
        listUsers(),
        listAppointments(),
      ]);
      setState({ users, appts });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const patients = state.users.filter((u) => u.role === "patient");
  const doctors = state.users.filter((u) => u.role === "doctor");
  const today = new Date().toISOString().slice(0, 10);
  const apptsToday = state.appts.filter((a) => a.date === today).length;
  const approved = state.appts.filter((a) => a.status === "approved").length;

  // Group last 7 days
  const weekly = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        day: d.toLocaleDateString(undefined, { weekday: "short" }),
        iso,
        count: 0,
      });
    }
    const map = new Map(days.map((d) => [d.iso, d]));
    state.appts.forEach((a) => {
      if (map.has(a.date)) map.get(a.date).count += 1;
    });
    return days;
  }, [state.appts]);

  return (
    <>
      <PageHeader
        title="Admin overview"
        subtitle="High-level metrics across your organization"
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard
              icon={FiUsers}
              label="Total patients"
              value={patients.length.toLocaleString()}
              tint="brand"
            />
            <StatCard
              icon={FiUserPlus}
              label="Total doctors"
              value={doctors.length}
              tint="mint"
            />
            <StatCard
              icon={FiCalendar}
              label="Appointments today"
              value={apptsToday}
              tint="amber"
            />
            <StatCard
              icon={FiActivity}
              label="Approved appts"
              value={approved}
              tint="violet"
            />
          </div>

          <div className="grid lg:grid-cols-3 gap-5 mt-6">
            <div className="card p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="section-title">Appointments — last 7 days</h3>
                  <p className="text-xs text-slate-500">Booking volume by day</p>
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weekly}>
                    <defs>
                      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2570eb" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="#2570eb" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#eef2f7" vertical={false} />
                    <XAxis
                      dataKey="day"
                      stroke="#94a3b8"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #e2e8f0",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#2570eb"
                      strokeWidth={2.5}
                      fill="url(#g1)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-5">
              <h3 className="section-title mb-3">Recent activity</h3>
              {state.appts.length === 0 ? (
                <div className="text-sm text-slate-500 py-6 text-center">
                  No activity yet.
                </div>
              ) : (
                <ul className="space-y-3">
                  {state.appts.slice(0, 5).map((a) => (
                    <li
                      key={a._id}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50"
                    >
                      <Avatar
                        name={a.patient?.name}
                        src={a.patient?.avatar}
                        size={40}
                        shape="square"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-800 truncate">
                          {a.patient?.name} → {a.doctor?.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {a.date} · {a.time}
                        </div>
                      </div>
                      <StatusChip status={a.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { listUsers } from "../../services/userApi.js";
import { listAppointments } from "../../services/appointmentApi.js";
import { extractError } from "../../services/api.js";

const COLORS = ["#2570eb", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#94a3b8"];

export default function AdminAnalytics() {
  const [users, setUsers] = useState([]);
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [u, a] = await Promise.all([listUsers(), listAppointments()]);
      setUsers(u);
      setAppts(a);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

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
    appts.forEach((a) => map.has(a.date) && (map.get(a.date).count += 1));
    return days;
  }, [appts]);

  const specialtyMix = useMemo(() => {
    const counts = {};
    appts.forEach((a) => {
      const s = a.doctor?.specialty || "Other";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [appts]);

  const monthlyRegs = useMemo(() => {
    const months = {};
    users.forEach((u) => {
      const d = new Date(u.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months[key] = (months[key] || 0) + 1;
    });
    return Object.entries(months)
      .sort()
      .slice(-6)
      .map(([month, count]) => ({ month, count }));
  }, [users]);

  const hasData = appts.length > 0 || users.length > 0;

  return (
    <>
      <PageHeader
        title="Analytics"
        subtitle="Live insights across your organization"
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && !hasData && (
        <EmptyState
          title="Not enough data yet"
          hint="Once users start booking, charts will appear here."
        />
      )}

      {!loading && !error && hasData && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-5">
            <h3 className="section-title mb-3">Weekly appointments</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly}>
                  <CartesianGrid stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                  <Bar dataKey="count" fill="#2570eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="section-title mb-3">Specialty mix</h3>
            <div className="h-72">
              {specialtyMix.length === 0 ? (
                <div className="h-full grid place-items-center text-sm text-slate-500">
                  No appointments yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={specialtyMix}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {specialtyMix.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="card p-5 lg:col-span-2">
            <h3 className="section-title mb-3">User registrations (last 6 months)</h3>
            <div className="h-80">
              {monthlyRegs.length === 0 ? (
                <div className="h-full grid place-items-center text-sm text-slate-500">
                  No registrations yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyRegs}>
                    <CartesianGrid stroke="#eef2f7" vertical={false} />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#10b981" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

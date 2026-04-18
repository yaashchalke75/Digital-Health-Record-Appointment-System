import { Fragment, useEffect, useState } from "react";
import { FiSave, FiClock } from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { updateProfile } from "../../services/userApi.js";
import {
  getAvailability,
  upsertMyAvailability,
} from "../../services/availabilityApi.js";
import { extractError } from "../../services/api.js";

const DAYS = [
  { key: "1", label: "Mon" },
  { key: "2", label: "Tue" },
  { key: "3", label: "Wed" },
  { key: "4", label: "Thu" },
  { key: "5", label: "Fri" },
  { key: "6", label: "Sat" },
  { key: "0", label: "Sun" },
];

const SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
  "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM",
];

const EMPTY = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };

export default function DoctorAvailability() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState("schedule"); // "schedule" | "practice"
  const [grid, setGrid] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [practice, setPractice] = useState({
    available: user?.available !== false,
    specialty: user?.specialty || "",
    experience: user?.experience || 0,
    fee: user?.fee || 0,
  });
  const [savingPractice, setSavingPractice] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAvailability(user._id);
      setGrid({ ...EMPTY, ...data.weeklySlots });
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

  const toggle = (dayKey, slot) => {
    setGrid((g) => {
      const list = new Set(g[dayKey] || []);
      if (list.has(slot)) list.delete(slot);
      else list.add(slot);
      return { ...g, [dayKey]: [...list] };
    });
  };

  const toggleDayAll = (dayKey) => {
    setGrid((g) => {
      const full = (g[dayKey] || []).length === SLOTS.length;
      return { ...g, [dayKey]: full ? [] : [...SLOTS] };
    });
  };

  const applyMonToFri = () => {
    setGrid((g) => {
      const source = g["1"] || [];
      return {
        ...g,
        1: [...source],
        2: [...source],
        3: [...source],
        4: [...source],
        5: [...source],
      };
    });
  };

  const clearAll = () => setGrid(EMPTY);

  const save = async () => {
    setSaving(true);
    try {
      await upsertMyAvailability(grid);
      toast.success("Schedule saved");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const savePractice = async (e) => {
    e.preventDefault();
    setSavingPractice(true);
    try {
      const updated = await updateProfile({
        available: practice.available,
        specialty: practice.specialty,
        experience: Number(practice.experience),
        fee: Number(practice.fee),
      });
      updateUser(updated);
      toast.success("Practice settings updated");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSavingPractice(false);
    }
  };

  const total = Object.values(grid).reduce((sum, list) => sum + list.length, 0);

  return (
    <>
      <PageHeader
        title="Availability"
        subtitle="Define your weekly schedule and practice details"
        actions={
          tab === "schedule" ? (
            <div className="flex items-center gap-2">
              <button onClick={clearAll} className="btn-ghost">Clear all</button>
              <button onClick={applyMonToFri} className="btn-ghost">
                Apply Mon → Fri
              </button>
              <button onClick={save} disabled={saving} className="btn-primary">
                <FiSave /> {saving ? "Saving..." : "Save schedule"}
              </button>
            </div>
          ) : null
        }
      />

      <div className="flex items-center gap-2 mb-5">
        {[
          { k: "schedule", label: "Weekly schedule" },
          { k: "practice", label: "Practice settings" },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
              tab === t.k
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "schedule" && (
        <>
          {loading && <Loader />}
          <ErrorBanner message={error} onRetry={load} />

          {!loading && !error && (
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="section-title">Pick your open time slots</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Patients will only see these times when booking.
                  </p>
                </div>
                <div className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                  <FiClock /> {total} slot{total !== 1 && "s"} enabled
                </div>
              </div>

              <div className="space-y-2">
                {DAYS.map((d) => {
                  const active = grid[d.key] || [];
                  const allOn = active.length === SLOTS.length;
                  return (
                    <div
                      key={d.key}
                      className="rounded-2xl border border-slate-100 hover:border-brand-200 transition"
                    >
                      <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50 rounded-t-2xl">
                        <div className="flex items-center gap-3">
                          <div className="w-10 text-sm font-bold text-slate-800">
                            {d.label}
                          </div>
                          <div className="text-xs text-slate-500">
                            {active.length === 0
                              ? "Off"
                              : `${active.length} slot${active.length !== 1 ? "s" : ""}`}
                          </div>
                        </div>
                        <button
                          onClick={() => toggleDayAll(d.key)}
                          className={`chip ${
                            allOn
                              ? "bg-brand-600 text-white"
                              : "bg-white text-brand-700 ring-1 ring-brand-200"
                          }`}
                        >
                          {allOn ? "Turn off all" : "Enable full day"}
                        </button>
                      </div>
                      <div className="p-3 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2">
                        {SLOTS.map((s) => {
                          const on = active.includes(s);
                          return (
                            <button
                              key={s}
                              onClick={() => toggle(d.key, s)}
                              className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition ring-1 ${
                                on
                                  ? "bg-emerald-500 text-white ring-emerald-500 shadow-sm"
                                  : "bg-white text-slate-500 ring-slate-200 hover:ring-brand-300 hover:text-brand-700"
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {tab === "practice" && (
        <form onSubmit={savePractice} className="card p-6 max-w-2xl space-y-5">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
            <div>
              <div className="font-semibold text-slate-800">
                Accepting bookings
              </div>
              <div className="text-xs text-slate-500">
                When off, patients can see your profile but can't book.
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setPractice((p) => ({ ...p, available: !p.available }))
              }
              className={`relative w-14 h-8 rounded-full transition ${
                practice.available ? "bg-emerald-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all ${
                  practice.available ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Specialty</label>
              <input
                className="input"
                value={practice.specialty}
                onChange={(e) =>
                  setPractice({ ...practice, specialty: e.target.value })
                }
                placeholder="e.g. Cardiologist"
              />
            </div>
            <div>
              <label className="label">Experience (years)</label>
              <input
                type="number"
                className="input"
                value={practice.experience}
                onChange={(e) =>
                  setPractice({ ...practice, experience: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label">Consultation fee (₹)</label>
              <input
                type="number"
                className="input"
                value={practice.fee}
                onChange={(e) =>
                  setPractice({ ...practice, fee: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button className="btn-primary" disabled={savingPractice}>
              {savingPractice ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}

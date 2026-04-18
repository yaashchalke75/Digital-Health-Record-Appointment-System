import { useEffect, useMemo, useState } from "react";
import { FiStar, FiArrowRight, FiCalendar } from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import SearchBar from "../../components/ui/SearchBar.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { listDoctors } from "../../services/userApi.js";
import { createAppointment } from "../../services/appointmentApi.js";
import { getSlotsForDate } from "../../services/availabilityApi.js";
import { extractError } from "../../services/api.js";
import { useToast } from "../../context/ToastContext.jsx";

function todayYMD() {
  return new Date().toISOString().slice(0, 10);
}

export default function BookAppointment() {
  const toast = useToast();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    date: todayYMD(),
    time: "",
    reason: "",
  });

  const [slotData, setSlotData] = useState({ available: [], all: [], booked: [] });
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listDoctors();
      setDoctors(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Fetch slots whenever modal opens or date changes
  useEffect(() => {
    if (!selected || !form.date) return;
    let cancelled = false;
    setLoadingSlots(true);
    getSlotsForDate(selected._id, form.date)
      .then((res) => {
        if (cancelled) return;
        setSlotData(res);
        setForm((f) =>
          res.available.includes(f.time)
            ? f
            : { ...f, time: res.available[0] || "" }
        );
      })
      .catch(() => {
        if (!cancelled) setSlotData({ available: [], all: [], booked: [] });
      })
      .finally(() => !cancelled && setLoadingSlots(false));
    return () => {
      cancelled = true;
    };
  }, [selected, form.date]);

  const specialties = useMemo(() => {
    const set = new Set(doctors.map((d) => d.specialty).filter(Boolean));
    return ["All", ...set];
  }, [doctors]);

  const filtered = useMemo(
    () =>
      doctors.filter(
        (d) =>
          (specialty === "All" || d.specialty === specialty) &&
          d.name.toLowerCase().includes(q.toLowerCase())
      ),
    [doctors, q, specialty]
  );

  const confirm = async (e) => {
    e.preventDefault();
    if (!form.time) {
      setSubmitError("Please pick a time slot");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      await createAppointment({
        doctor: selected._id,
        date: form.date,
        time: form.time,
        reason: form.reason,
      });
      toast.success(`Booked with ${selected.name}`);
      setDone({
        doctor: selected.name,
        slot: `${form.date} · ${form.time}`,
      });
      setSelected(null);
      setForm({ date: todayYMD(), time: "", reason: "" });
    } catch (err) {
      setSubmitError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Book appointment"
        subtitle="Find a doctor and pick a time that works for you"
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && (
        <>
          <div className="card p-4 md:p-5 mb-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <SearchBar
                value={q}
                onChange={setQ}
                placeholder="Search doctors by name"
              />
              <div className="flex items-center gap-2 flex-wrap">
                {specialties.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpecialty(s)}
                    className={`chip ${
                      specialty === s
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No doctors match your filters"
              hint="Try clearing the search or pick a different specialty."
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((d) => (
                <div key={d._id} className="card p-5 hover:shadow-soft transition">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={d.name}
                      src={d.avatar}
                      size={56}
                      shape="square"
                      ringClass="ring-2 ring-brand-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 truncate">
                        {d.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {d.specialty || "General"}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1 text-amber-500">
                      <FiStar className="fill-current" />
                      <span className="font-semibold text-slate-800">4.8</span>
                    </div>
                    <div className="text-slate-500">
                      {d.experience || 0} yrs exp
                    </div>
                    <div className="ml-auto font-semibold text-slate-900">
                      ₹ {d.fee || 0}
                    </div>
                  </div>
                  <button
                    disabled={d.available === false}
                    onClick={() => setSelected(d)}
                    className="btn-primary w-full mt-4"
                  >
                    {d.available === false ? (
                      "Not available"
                    ) : (
                      <>
                        Book now <FiArrowRight />
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Modal
        open={!!selected}
        onClose={() => {
          setSelected(null);
          setSubmitError("");
        }}
        title={selected ? `Book with ${selected.name}` : ""}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setSelected(null)}>
              Cancel
            </button>
            <button
              form="book-form"
              className="btn-primary"
              type="submit"
              disabled={submitting || !form.time}
            >
              {submitting ? "Booking..." : "Confirm booking"}
            </button>
          </>
        }
      >
        <form id="book-form" onSubmit={confirm} className="space-y-4">
          {submitError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {submitError}
            </div>
          )}
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              required
              className="input"
              value={form.date}
              min={todayYMD()}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Available slots</label>
            {loadingSlots ? (
              <div className="py-8 grid place-items-center text-sm text-slate-500">
                Loading slots...
              </div>
            ) : slotData.all.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
                <FiCalendar />
                This doctor doesn't have any hours configured for the selected
                weekday. Try another date.
              </div>
            ) : slotData.available.length === 0 ? (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                All {slotData.all.length} slots are booked on this date. Please
                pick another day.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {slotData.all.map((s) => {
                  const booked = slotData.booked?.includes(s);
                  const active = form.time === s;
                  return (
                    <button
                      type="button"
                      key={s}
                      disabled={booked}
                      onClick={() => setForm({ ...form, time: s })}
                      className={`rounded-xl py-2 text-sm font-semibold ring-1 transition ${
                        booked
                          ? "bg-slate-100 text-slate-400 ring-slate-200 line-through cursor-not-allowed"
                          : active
                          ? "bg-brand-600 text-white ring-brand-600"
                          : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div>
            <label className="label">Reason for visit</label>
            <textarea
              required
              className="input min-h-[90px]"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Brief description of symptoms or concern"
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={!!done}
        onClose={() => setDone(null)}
        title="Booking confirmed!"
        footer={
          <button className="btn-primary" onClick={() => setDone(null)}>
            Great
          </button>
        }
      >
        {done && (
          <div className="space-y-2 text-sm text-slate-700">
            <div>
              Your appointment with <b>{done.doctor}</b> is scheduled at{" "}
              <b>{done.slot}</b>.
            </div>
            <div className="text-slate-500">
              Status: <span className="font-semibold">Pending approval</span>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

import { useEffect, useMemo, useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import {
  listMyPrescriptions,
  createPrescription,
  deletePrescription,
} from "../../services/prescriptionApi.js";
import { listAppointments } from "../../services/appointmentApi.js";
import { extractError } from "../../services/api.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function DoctorPrescriptions() {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [open, setOpen] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patientId: "",
    diagnosis: "",
    notes: "",
    medicines: [{ name: "", dose: "", duration: "" }],
  });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [rx, a] = await Promise.all([
        listMyPrescriptions(),
        listAppointments(),
      ]);
      setList(rx);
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

  // Unique patient list from the doctor's appointments
  const patients = useMemo(() => {
    const map = new Map();
    appts.forEach((a) => {
      if (a.patient && !map.has(a.patient._id)) map.set(a.patient._id, a.patient);
    });
    return Array.from(map.values());
  }, [appts]);

  useEffect(() => {
    if (patients.length && !form.patientId) {
      setForm((f) => ({ ...f, patientId: patients[0]._id }));
    }
  }, [patients, form.patientId]);

  const addRow = () =>
    setForm((f) => ({
      ...f,
      medicines: [...f.medicines, { name: "", dose: "", duration: "" }],
    }));

  const updateRow = (i, k, v) =>
    setForm((f) => {
      const meds = f.medicines.map((m, idx) =>
        idx === i ? { ...m, [k]: v } : m
      );
      return { ...f, medicines: meds };
    });

  const removeRow = (i) =>
    setForm((f) => ({
      ...f,
      medicines: f.medicines.filter((_, idx) => idx !== i),
    }));

  const save = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      const created = await createPrescription({
        patient: form.patientId,
        diagnosis: form.diagnosis,
        notes: form.notes,
        medicines: form.medicines.filter((m) => m.name.trim()),
      });
      setList((l) => [created, ...l]);
      toast.success("Prescription issued");
      setOpen(false);
      setForm({
        patientId: patients[0]?._id || "",
        diagnosis: "",
        notes: "",
        medicines: [{ name: "", dose: "", duration: "" }],
      });
    } catch (err) {
      setSubmitError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this prescription?")) return;
    try {
      await deletePrescription(id);
      setList((l) => l.filter((rx) => rx._id !== id));
      toast.success("Prescription deleted");
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Prescriptions"
        subtitle="Create and manage digital prescriptions"
        actions={
          <button
            className="btn-primary"
            onClick={() => setOpen(true)}
            disabled={patients.length === 0}
          >
            <FiPlus /> New prescription
          </button>
        }
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && patients.length === 0 && (
        <EmptyState
          title="No patients yet"
          hint="You can issue prescriptions once a patient books an appointment with you."
        />
      )}

      {!loading && !error && list.length > 0 && (
        <div className="grid md:grid-cols-2 gap-5">
          {list.map((rx) => (
            <div key={rx._id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold text-slate-900">
                    {rx.patient?.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(rx.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                    Rx
                  </span>
                  <button
                    onClick={() => remove(rx._id)}
                    className="btn-ghost !px-2 !py-1.5 hover:!text-rose-600"
                    aria-label="Delete"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
              <div className="mt-3 text-sm">
                <div className="text-slate-500 text-xs uppercase tracking-wider">
                  Diagnosis
                </div>
                <div className="font-semibold text-slate-800">
                  {rx.diagnosis}
                </div>
              </div>
              {rx.medicines?.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-sm">
                  {rx.medicines.map((m, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50"
                    >
                      <span className="font-medium text-slate-800">{m.name}</span>
                      <span className="text-xs text-slate-500">
                        {m.dose} {m.duration && `· ${m.duration}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {rx.notes && (
                <p className="mt-3 text-xs text-slate-500 italic">{rx.notes}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New prescription"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              className="btn-primary"
              type="submit"
              form="rx-form"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        <form id="rx-form" onSubmit={save} className="space-y-4">
          {submitError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {submitError}
            </div>
          )}
          <div>
            <label className="label">Patient</label>
            <select
              className="input"
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              required
            >
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Diagnosis</label>
            <input
              required
              className="input"
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label !mb-0">Medicines</label>
              <button
                type="button"
                onClick={addRow}
                className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-100"
              >
                <FiPlus /> Add
              </button>
            </div>
            <div className="space-y-2">
              {form.medicines.map((m, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <input
                    className="input col-span-5"
                    placeholder="Name"
                    value={m.name}
                    onChange={(e) => updateRow(i, "name", e.target.value)}
                  />
                  <input
                    className="input col-span-3"
                    placeholder="Dose"
                    value={m.dose}
                    onChange={(e) => updateRow(i, "dose", e.target.value)}
                  />
                  <input
                    className="input col-span-3"
                    placeholder="Duration"
                    value={m.duration}
                    onChange={(e) => updateRow(i, "duration", e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(i)}
                    className="btn-ghost col-span-1 !px-0"
                    disabled={form.medicines.length === 1}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input min-h-[80px]"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}

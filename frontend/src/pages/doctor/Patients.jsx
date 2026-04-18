import { useEffect, useMemo, useState } from "react";
import { FiPhone, FiMail } from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { listAppointments } from "../../services/appointmentApi.js";
import { extractError } from "../../services/api.js";

export default function DoctorPatients() {
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listAppointments();
      setAppts(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Unique patients from appointment list
  const patients = useMemo(() => {
    const map = new Map();
    appts.forEach((a) => {
      if (a.patient && !map.has(a.patient._id)) {
        map.set(a.patient._id, {
          ...a.patient,
          visits: 1,
        });
      } else if (a.patient) {
        map.get(a.patient._id).visits += 1;
      }
    });
    return Array.from(map.values());
  }, [appts]);

  return (
    <>
      <PageHeader title="My patients" subtitle="People under your care" />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && patients.length === 0 && (
        <EmptyState
          title="No patients yet"
          hint="Patients you've seen will show up here."
        />
      )}

      {!loading && !error && patients.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {patients.map((p) => (
            <div key={p._id} className="card p-5">
              <div className="flex items-center gap-3">
                <Avatar
                  name={p.name}
                  src={p.avatar}
                  size={48}
                  shape="square"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-800 truncate">
                    {p.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {p.age ? `${p.age} · ` : ""}
                    {p.gender || ""}
                    {p.bloodGroup ? ` · ${p.bloodGroup}` : ""}
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <FiMail className="text-slate-400" /> {p.email}
                </div>
                {p.phone && (
                  <div className="flex items-center gap-2">
                    <FiPhone className="text-slate-400" /> {p.phone}
                  </div>
                )}
              </div>
              <div className="mt-4 text-xs text-slate-500">
                {p.visits} appointment{p.visits !== 1 && "s"}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

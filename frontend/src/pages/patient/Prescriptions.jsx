import { useEffect, useState } from "react";
import PageHeader from "../../components/ui/PageHeader.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { listMyPrescriptions } from "../../services/prescriptionApi.js";
import { extractError } from "../../services/api.js";

export default function PatientPrescriptions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listMyPrescriptions();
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

  return (
    <>
      <PageHeader
        title="My prescriptions"
        subtitle="Medicines prescribed by your doctors"
      />

      {loading && <Loader />}
      <ErrorBanner message={error} onRetry={load} />

      {!loading && !error && list.length === 0 && (
        <EmptyState
          title="No prescriptions yet"
          hint="Your doctor will issue digital prescriptions here."
        />
      )}

      {!loading && !error && list.length > 0 && (
        <div className="grid md:grid-cols-2 gap-5">
          {list.map((rx) => (
            <div key={rx._id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-slate-500">
                    {new Date(rx.createdAt).toLocaleDateString()}
                  </div>
                  <div className="font-semibold text-slate-900">
                    {rx.diagnosis}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Prescribed by {rx.doctor?.name}
                  </div>
                </div>
                <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                  Active
                </span>
              </div>
              {rx.medicines?.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {rx.medicines.map((m, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50"
                    >
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          {m.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {m.dose} {m.duration && `· ${m.duration}`}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-brand-700">
                        Take as directed
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {rx.notes && (
                <div className="mt-4 p-3 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-100">
                  💡 {rx.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

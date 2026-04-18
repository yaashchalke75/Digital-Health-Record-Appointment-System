import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiSearch,
  FiUser,
  FiUserPlus,
  FiCalendar,
  FiClipboard,
  FiX,
} from "react-icons/fi";
import useDebounced from "../../utils/useDebounced.js";
import { globalSearch } from "../../services/searchApi.js";
import { useAuth } from "../../context/AuthContext.jsx";
import Avatar from "../ui/Avatar.jsx";

export default function GlobalSearch() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({
    doctors: [],
    patients: [],
    appointments: [],
    prescriptions: [],
  });
  const debouncedQ = useDebounced(q, 300);
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch on debounced query change
  useEffect(() => {
    if (!debouncedQ || debouncedQ.length < 2) {
      setResults({ doctors: [], patients: [], appointments: [], prescriptions: [] });
      return;
    }
    let cancelled = false;
    setLoading(true);
    globalSearch(debouncedQ)
      .then((res) => !cancelled && setResults(res))
      .catch(() => !cancelled && setResults({ doctors: [], patients: [], appointments: [], prescriptions: [] }))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debouncedQ]);

  // Click outside to close
  useEffect(() => {
    const onDocClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Cmd/Ctrl + K to focus
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (path) => {
    setOpen(false);
    setQ("");
    navigate(path);
  };

  const totalResults =
    results.doctors.length +
    results.patients.length +
    results.appointments.length +
    results.prescriptions.length;

  const hasSections =
    totalResults > 0 && !loading && debouncedQ.length >= 2;

  return (
    <div ref={boxRef} className="relative flex-1 max-w-lg">
      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search patients, doctors, records..."
          className="input pl-9 pr-16 bg-slate-50 border-slate-100"
        />
        <kbd className="hidden md:inline-flex absolute right-3 top-1/2 -translate-y-1/2 items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
          ⌘K
        </kbd>
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              inputRef.current?.focus();
            }}
            className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <FiX />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && q.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50 max-h-[70vh] overflow-y-auto"
          >
            {loading && (
              <div className="py-8 grid place-items-center text-sm text-slate-500">
                Searching...
              </div>
            )}
            {!loading && debouncedQ.length < 2 && (
              <div className="py-6 text-center text-xs text-slate-500">
                Keep typing... (min 2 chars)
              </div>
            )}
            {!loading && debouncedQ.length >= 2 && totalResults === 0 && (
              <div className="py-10 text-center">
                <div className="text-sm font-semibold text-slate-800">
                  No results for "{debouncedQ}"
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Try a different query.
                </div>
              </div>
            )}

            {hasSections && (
              <div className="py-2">
                {results.doctors.length > 0 && (
                  <Section title="Doctors" icon={FiUserPlus}>
                    {results.doctors.map((d) => (
                      <ResultRow
                        key={d._id}
                        avatar={d.avatar}
                        name={d.name}
                        sub={d.specialty || d.email}
                        onClick={() =>
                          user?.role === "patient"
                            ? go("/patient/book")
                            : go("/admin/doctors")
                        }
                      />
                    ))}
                  </Section>
                )}
                {results.patients.length > 0 && (
                  <Section title="Patients" icon={FiUser}>
                    {results.patients.map((p) => (
                      <ResultRow
                        key={p._id}
                        avatar={p.avatar}
                        name={p.name}
                        sub={p.email}
                        onClick={() =>
                          user?.role === "doctor"
                            ? go("/doctor/patients")
                            : go("/admin/patients")
                        }
                      />
                    ))}
                  </Section>
                )}
                {results.appointments.length > 0 && (
                  <Section title="Appointments" icon={FiCalendar}>
                    {results.appointments.map((a) => (
                      <ResultRow
                        key={a._id}
                        name={`${a.patient?.name || "—"} · ${a.doctor?.name || "—"}`}
                        sub={`${a.date} · ${a.time} · ${a.status}`}
                        onClick={() => go(`/${user.role}/appointments`)}
                      />
                    ))}
                  </Section>
                )}
                {results.prescriptions.length > 0 && (
                  <Section title="Prescriptions" icon={FiClipboard}>
                    {results.prescriptions.map((rx) => (
                      <ResultRow
                        key={rx._id}
                        name={rx.diagnosis}
                        sub={`${rx.patient?.name || "—"} · ${rx.doctor?.name || "—"}`}
                        onClick={() =>
                          go(
                            user?.role === "patient"
                              ? "/patient/prescriptions"
                              : "/doctor/prescriptions"
                          )
                        }
                      />
                    ))}
                  </Section>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <div>
      <div className="px-4 pt-3 pb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        <Icon className="w-3.5 h-3.5" />
        {title}
      </div>
      <div>{children}</div>
    </div>
  );
}

function ResultRow({ avatar, name, sub, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 text-left transition"
    >
      <Avatar name={name || "?"} src={avatar} size={36} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-slate-800 truncate">
          {name}
        </div>
        <div className="text-xs text-slate-500 truncate">{sub}</div>
      </div>
    </button>
  );
}

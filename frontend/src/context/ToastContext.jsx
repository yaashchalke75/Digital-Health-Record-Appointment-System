import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiCheckCircle,
  FiAlertCircle,
  FiInfo,
  FiAlertTriangle,
  FiX,
} from "react-icons/fi";

const ToastContext = createContext(null);

const VARIANTS = {
  success: {
    icon: FiCheckCircle,
    ring: "ring-emerald-200",
    tint: "from-emerald-500 to-emerald-700",
    bar: "bg-emerald-500",
  },
  error: {
    icon: FiAlertCircle,
    ring: "ring-rose-200",
    tint: "from-rose-500 to-rose-700",
    bar: "bg-rose-500",
  },
  info: {
    icon: FiInfo,
    ring: "ring-brand-200",
    tint: "from-brand-500 to-brand-700",
    bar: "bg-brand-500",
  },
  warning: {
    icon: FiAlertTriangle,
    ring: "ring-amber-200",
    tint: "from-amber-500 to-amber-600",
    bar: "bg-amber-500",
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((l) => l.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (variant, message, opts = {}) => {
      const id = crypto.randomUUID();
      const duration = opts.duration ?? 3800;
      setToasts((l) => [
        ...l,
        { id, variant, message, title: opts.title, duration },
      ]);
      if (duration > 0) setTimeout(() => remove(id), duration);
      return id;
    },
    [remove]
  );

  const api = useMemo(
    () => ({
      success: (msg, opts) => push("success", msg, opts),
      error: (msg, opts) => push("error", msg, opts),
      info: (msg, opts) => push("info", msg, opts),
      warning: (msg, opts) => push("warning", msg, opts),
      dismiss: remove,
    }),
    [push, remove]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2.5 w-[360px] max-w-[calc(100vw-2rem)]">
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const v = VARIANTS[t.variant] || VARIANTS.info;
            const Icon = v.icon;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: -12, x: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 80, scale: 0.95, transition: { duration: 0.18 } }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                className={`pointer-events-auto relative bg-white border border-slate-200 shadow-2xl rounded-2xl overflow-hidden ring-1 ${v.ring}`}
              >
                <div className="flex items-start gap-3 p-3.5 pr-10">
                  <div
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${v.tint} text-white grid place-items-center shrink-0`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    {t.title && (
                      <div className="text-sm font-semibold text-slate-900">
                        {t.title}
                      </div>
                    )}
                    <div className="text-sm text-slate-700 break-words">
                      {t.message}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => remove(t.id)}
                  className="absolute top-2.5 right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  aria-label="Dismiss"
                >
                  <FiX className="w-4 h-4" />
                </button>
                {t.duration > 0 && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: t.duration / 1000, ease: "linear" }}
                    className={`absolute left-0 bottom-0 h-0.5 w-full origin-left ${v.bar}`}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

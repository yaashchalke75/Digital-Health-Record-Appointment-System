import { motion } from "framer-motion";

export default function StatCard({ icon: Icon, label, value, delta, tint = "brand" }) {
  const tints = {
    brand: "from-brand-500 to-brand-700",
    mint: "from-emerald-500 to-emerald-700",
    rose: "from-rose-500 to-rose-700",
    amber: "from-amber-500 to-amber-600",
    violet: "from-violet-500 to-violet-700",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 flex items-center gap-4"
    >
      <div
        className={`w-12 h-12 rounded-2xl grid place-items-center bg-gradient-to-br ${tints[tint]} text-white shadow-soft`}
      >
        {Icon && <Icon className="w-6 h-6" />}
      </div>
      <div className="flex-1">
        <div className="text-xs font-medium text-slate-500">{label}</div>
        <div className="text-2xl font-bold text-slate-900 leading-tight">
          {value}
        </div>
        {delta != null && (
          <div
            className={`text-xs font-semibold mt-0.5 ${
              delta >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% vs last week
          </div>
        )}
      </div>
    </motion.div>
  );
}

const MAP = {
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  completed: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};

export default function StatusChip({ status }) {
  const cls = MAP[status] || MAP.pending;
  return (
    <span className={`chip capitalize ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

import { FiInbox } from "react-icons/fi";

export default function EmptyState({ icon: Icon = FiInbox, title, hint }) {
  return (
    <div className="text-center py-12">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 grid place-items-center mx-auto mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-sm font-semibold text-slate-800">{title}</div>
      {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
    </div>
  );
}

import { FiChevronUp, FiChevronDown } from "react-icons/fi";

export default function SortHeader({ label, field, sort, onSort, className = "" }) {
  if (!field) {
    return <th className={`py-3 pr-3 ${className}`}>{label}</th>;
  }
  const current = sort.startsWith("-") ? sort.slice(1) : sort;
  const dir = sort.startsWith("-") ? "desc" : "asc";
  const active = current === field;
  const toggle = () => {
    if (!active) return onSort(`-${field}`);
    onSort(dir === "desc" ? field : `-${field}`);
  };
  return (
    <th className={`py-3 pr-3 ${className}`}>
      <button
        onClick={toggle}
        className={`inline-flex items-center gap-1 transition ${
          active ? "text-brand-700" : "text-slate-500 hover:text-slate-800"
        }`}
      >
        {label}
        <span className="flex flex-col -my-0.5">
          <FiChevronUp
            className={`w-3 h-3 -mb-1 ${
              active && dir === "asc" ? "opacity-100" : "opacity-30"
            }`}
          />
          <FiChevronDown
            className={`w-3 h-3 ${
              active && dir === "desc" ? "opacity-100" : "opacity-30"
            }`}
          />
        </span>
      </button>
    </th>
  );
}

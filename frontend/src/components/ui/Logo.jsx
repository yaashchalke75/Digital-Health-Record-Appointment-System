export default function Logo({ size = 36, withText = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <defs>
          <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#3b8df6" />
            <stop offset="1" stopColor="#1d59d8" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill="url(#lg)" />
        <path d="M28 14h8v14h14v8H36v14h-8V36H14v-8h14z" fill="#fff" />
      </svg>
      {withText && (
        <div className="leading-none">
          <div className="text-lg font-extrabold tracking-tight text-slate-900">
            MediCare
          </div>
          <div className="text-[11px] font-medium text-slate-500 -mt-0.5">
            Health Records · Appointments
          </div>
        </div>
      )}
    </div>
  );
}

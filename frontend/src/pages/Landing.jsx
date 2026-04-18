import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValue,
  AnimatePresence,
} from "framer-motion";
import {
  FiActivity,
  FiCalendar,
  FiShield,
  FiUsers,
  FiFileText,
  FiCheck,
  FiArrowRight,
  FiStar,
  FiHeart,
  FiClock,
  FiAward,
  FiZap,
  FiLock,
  FiTrendingUp,
  FiPlay,
  FiDownload,
  FiBell,
  FiSearch,
  FiMessageCircle,
  FiGlobe,
  FiSmartphone,
  FiDatabase,
  FiEye,
  FiRefreshCw,
  FiMenu,
  FiX,
  FiChevronDown,
} from "react-icons/fi";
import Logo from "../components/ui/Logo.jsx";

/* ---------- helpers ---------- */

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

function AnimatedNumber({ value, suffix = "", duration = 1.8 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min((now - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.floor(eased * value));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, duration]);
  return (
    <span ref={ref}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ---------- Ambient mesh (single background layer, intentionally subtle) ---------- */
function AmbientMesh() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Soft grid mask */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(148 163 184 / 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgb(148 163 184 / 0.22) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 70% 55% at 50% 30%, black 30%, transparent 85%)",
        }}
      />
      {/* Single slow flowing gradient (no clutter) */}
      <motion.div
        className="absolute -top-40 right-[-10%] w-[780px] h-[780px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, rgba(59,141,246,0.35), rgba(16,185,129,0.18) 45%, transparent 70%)",
        }}
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-20 left-[-15%] w-[620px] h-[620px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 70% 70%, rgba(16,185,129,0.25), transparent 70%)",
        }}
        animate={{ x: [0, -20, 0], y: [0, -15, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

/* ---------- Live ECG line (continuous medical heartbeat trace) ---------- */
function ECGLine() {
  // Deterministic heartbeat pattern across 3 PQRST cycles.
  // Path is drawn once; a mask "reveals" it left→right on a 4s loop.
  const path =
    "M0 30 L30 30 L42 30 L48 22 L54 38 L60 18 L66 30 L90 30 L100 30 L108 28 L112 30 L140 30 L152 30 L158 22 L164 38 L170 18 L176 30 L200 30 L210 30 L218 28 L222 30 L250 30 L262 30 L268 22 L274 38 L280 18 L286 30 L310 30 L320 30 L328 28 L332 30 L360 30";

  return (
    <svg
      viewBox="0 0 360 60"
      preserveAspectRatio="none"
      className="w-full h-12"
    >
      <defs>
        <linearGradient id="ecgGrad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#3b8df6" />
        </linearGradient>
        <linearGradient id="ecgGlow" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
          <stop offset="50%" stopColor="#10b981" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Dim baseline trace */}
      <path
        d={path}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bright animated trace */}
      <motion.path
        d={path}
        fill="none"
        stroke="url(#ecgGrad)"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.9 }}
        animate={{ pathLength: [0, 1, 1], opacity: [0.9, 1, 0.9] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "linear" }}
      />
      {/* Scanning glow follows the path */}
      <motion.rect
        x="0"
        y="0"
        width="80"
        height="60"
        fill="url(#ecgGlow)"
        initial={{ x: -80 }}
        animate={{ x: 360 }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "linear" }}
      />
    </svg>
  );
}

/* ---------- Circular progress ring (animates to targetPct) ---------- */
function ProgressRing({ size = 64, stroke = 6, pct = 60 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth={stroke}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth={stroke}
        strokeLinecap="round"
        initial={{ strokeDasharray: c, strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - (c * pct) / 100 }}
        transition={{ duration: 1.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#3b8df6" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ---------- Hero Visual: single device mockup with live motion inside ---------- */
function HeroVisual() {
  const schedule = [
    { d: "Dr. Aarav Mehta", s: "Cardiology", t: "10:30", c: "from-brand-500 to-brand-700" },
    { d: "Dr. Priya Sharma", s: "Dermatology", t: "11:15", c: "from-emerald-500 to-emerald-700" },
    { d: "Dr. Neha Kapoor", s: "Pediatrics", t: "02:30", c: "from-violet-500 to-violet-700" },
  ];

  // Cycle "active" appointment every 2.4s to simulate a live day agenda.
  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = setInterval(
      () => setActive((i) => (i + 1) % schedule.length),
      2400
    );
    return () => clearInterval(id);
  }, [schedule.length]);

  return (
    <div
      className="relative mx-auto w-full max-w-[420px] select-none"
      style={{ perspective: 1600 }}
    >
      {/* Ambient focal halo behind the device */}
      <div
        className="absolute inset-0 -z-10 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, rgba(59,141,246,0.32), rgba(16,185,129,0.22) 40%, transparent 72%)",
        }}
      />

      {/* Breathing aurora ring — soft, expensive-looking glow around the frame */}
      <motion.div
        aria-hidden
        className="absolute -inset-4 -z-10 rounded-[56px] opacity-70 blur-2xl"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(59,141,246,0.35), rgba(16,185,129,0.35), rgba(139,92,246,0.3), rgba(59,141,246,0.35))",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      />

      {/* Device card — glassy gradient shell, no hard bezel */}
      <motion.div
        initial={{ opacity: 0, y: 30, rotateX: -4, rotateY: 4 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ rotateY: -2, rotateX: 2, transition: { duration: 0.4 } }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative rounded-[36px] p-[2px] bg-gradient-to-br from-white/80 via-slate-200/60 to-slate-300/50 shadow-[0_50px_100px_-30px_rgba(15,23,42,0.35),0_20px_45px_-15px_rgba(37,112,235,0.18)]"
      >
        {/* Inner frame with gradient border */}
        <div
          className="relative rounded-[34px] p-px"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(226,232,240,0.6) 50%, rgba(186,230,253,0.7) 100%)",
          }}
        >
          {/* Screen */}
          <div className="relative bg-white rounded-[32px] overflow-hidden ring-1 ring-slate-200/70">
            {/* Subtle top sheen for glass effect */}
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-24 pointer-events-none opacity-60"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 100%)",
              }}
            />

            {/* Status bar */}
            <div className="relative flex items-center justify-between px-6 pt-3 pb-2 text-[10px] font-semibold text-slate-500">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-slate-400" />
                <span className="w-1 h-1 rounded-full bg-slate-400" />
                <span className="w-1 h-1 rounded-full bg-slate-400" />
              </span>
            </div>

            {/* Header */}
            <div className="relative px-5 pt-2 pb-3 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Today · Thu
              </div>
              <div className="font-extrabold text-slate-900 text-lg leading-tight">
                Your schedule
              </div>
            </div>
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </motion.div>
          </div>

          {/* Live ECG block */}
          <div className="mx-5 mb-3 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-3 overflow-hidden relative">
            <div className="flex items-center justify-between mb-1">
              <div>
                <div className="text-[10px] font-semibold text-white/60 uppercase tracking-wider">
                  Heart rate
                </div>
                <div className="font-extrabold text-white text-xl leading-none">
                  <AnimatedNumber value={72} />
                  <span className="text-xs font-medium text-white/60 ml-1">
                    bpm
                  </span>
                </div>
              </div>
              <motion.div
                animate={{ scale: [1, 1.25, 1] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-8 h-8 rounded-xl bg-rose-500/90 grid place-items-center text-white"
              >
                <FiHeart className="w-4 h-4 fill-current" />
              </motion.div>
            </div>
            <ECGLine />
          </div>

          {/* Appointments — cycling highlight */}
          <div className="px-5 space-y-2 pb-3">
            {schedule.map((r, i) => {
              const isActive = i === active;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.3 + i * 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative"
                >
                  <motion.div
                    animate={{
                      backgroundColor: isActive ? "#ffffff" : "#f8fafc",
                      borderColor: isActive ? "#bfe0fe" : "transparent",
                      scale: isActive ? 1.02 : 1,
                      boxShadow: isActive
                        ? "0 10px 25px -12px rgba(37,112,235,0.25)"
                        : "0 0 0 rgba(0,0,0,0)",
                    }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="flex items-center gap-3 p-2.5 rounded-2xl border"
                  >
                    <div
                      className={`relative w-9 h-9 rounded-xl bg-gradient-to-br ${r.c} text-white grid place-items-center shrink-0`}
                    >
                      <FiCalendar className="w-4 h-4" />
                      {isActive && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0.7 }}
                          animate={{ scale: 1.8, opacity: 0 }}
                          transition={{ duration: 1.2, repeat: Infinity }}
                          className={`absolute inset-0 rounded-xl bg-gradient-to-br ${r.c}`}
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {r.d}
                      </div>
                      <div className="text-[10px] text-slate-500">{r.s}</div>
                    </div>
                    <div className="text-xs font-extrabold text-slate-800 tabular-nums">
                      {r.t}
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom dock: progress ring + stats */}
          <div className="mx-5 mb-5 p-3 rounded-2xl bg-gradient-to-br from-brand-50 to-emerald-50 border border-brand-100 flex items-center gap-3">
            <div className="relative w-16 h-16 shrink-0">
              <ProgressRing size={64} stroke={6} pct={60} />
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center leading-none">
                  <div className="text-sm font-extrabold text-slate-900">
                    60%
                  </div>
                  <div className="text-[8px] font-bold text-slate-500 uppercase">
                    day
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-2">
              <div>
                <div className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">
                  Done
                </div>
                <div className="text-sm font-extrabold text-slate-900">
                  3 <span className="text-xs font-medium text-slate-500">/ 5</span>
                </div>
              </div>
              <div>
                <div className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">
                  Next in
                </div>
                <div className="text-sm font-extrabold text-brand-700">
                  42m
                </div>
              </div>
            </div>
          </div>

            {/* Home indicator */}
            <div className="pb-2 grid place-items-center">
              <div className="w-28 h-1 rounded-full bg-slate-300" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Two small, *purposeful* orbiting dots (NOT cards) to suggest liveness */}
      <motion.div
        aria-hidden
        className="absolute top-10 -left-4 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.7)]"
        animate={{ y: [0, 12, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute bottom-24 -right-3 w-2 h-2 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(59,141,246,0.7)]"
        animate={{ y: [0, -10, 0], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      />
    </div>
  );
}

/* ---------- Marquee ---------- */
function Marquee({ items, reverse = false }) {
  return (
    <div className="relative overflow-hidden py-5 border-y border-slate-200/60 bg-white/50 backdrop-blur">
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-white to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-white to-transparent z-10" />
      <motion.div
        className="flex gap-10 whitespace-nowrap"
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
      >
        {[...items, ...items].map((t, i) => (
          <div
            key={i}
            className="flex items-center gap-3 text-slate-700 font-semibold text-sm"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-100 to-emerald-100 grid place-items-center text-brand-700">
              <t.icon />
            </span>
            {t.label}
            <span className="w-1 h-1 rounded-full bg-slate-400" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* ---------- Bento feature card ---------- */
function BentoCard({
  className = "",
  title,
  description,
  icon: Icon,
  gradient = "from-brand-500 to-brand-700",
  children,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className={`group relative overflow-hidden rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-2xl transition-all ${className}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-[0.04] transition`}
      />
      <div className="relative p-6 flex flex-col h-full">
        {Icon && (
          <motion.div
            whileHover={{ rotate: [0, -6, 6, 0] }}
            transition={{ duration: 0.5 }}
            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} text-white grid place-items-center shadow-soft mb-4`}
          >
            <Icon className="w-5 h-5" />
          </motion.div>
        )}
        <h3 className="font-bold text-slate-900 text-lg leading-tight">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {description}
          </p>
        )}
        {children && <div className="mt-4 flex-1">{children}</div>}
      </div>
    </motion.div>
  );
}

/* ---------- Dashboard preview ---------- */
function DashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <div className="absolute inset-x-0 -top-20 h-40 bg-gradient-to-br from-brand-400/30 to-emerald-400/20 blur-3xl" />
      <div className="relative mx-auto max-w-5xl rounded-[28px] border border-slate-200 bg-white p-2 shadow-2xl">
        <div className="rounded-[22px] overflow-hidden bg-slate-50">
          {/* Window chrome */}
          <div className="flex items-center gap-2 px-4 py-3 bg-white border-b border-slate-100">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-400" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="px-3 py-1 rounded-lg bg-slate-100 text-xs text-slate-500 flex items-center gap-2">
                <FiLock className="text-emerald-500" />
                app.medicare.health/dashboard
              </div>
            </div>
          </div>
          {/* Dashboard body */}
          <div className="grid grid-cols-12 gap-3 p-4">
            {/* Sidebar */}
            <div className="col-span-3 space-y-2">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-brand-600 text-white">
                <FiActivity className="w-4 h-4" />
                <span className="text-xs font-semibold">Overview</span>
              </div>
              {[FiCalendar, FiUsers, FiFileText, FiTrendingUp].map((Icon, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100"
                >
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span className="text-xs text-slate-600">
                    {["Appointments", "Patients", "Records", "Analytics"][i]}
                  </span>
                </div>
              ))}
            </div>
            {/* Main */}
            <div className="col-span-9 space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { v: "1,284", l: "Patients", c: "from-brand-500 to-brand-600" },
                  { v: "42", l: "Doctors", c: "from-emerald-500 to-emerald-600" },
                  { v: "58", l: "Today", c: "from-amber-500 to-amber-600" },
                  { v: "₹4.8L", l: "Revenue", c: "from-violet-500 to-violet-600" },
                ].map((k, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.08 }}
                    className="bg-white rounded-xl p-2.5 border border-slate-100"
                  >
                    <div
                      className={`w-6 h-6 rounded-lg bg-gradient-to-br ${k.c} mb-1.5`}
                    />
                    <div className="text-sm font-bold text-slate-900">{k.v}</div>
                    <div className="text-[10px] text-slate-500">{k.l}</div>
                  </motion.div>
                ))}
              </div>
              <div className="bg-white rounded-xl p-3 border border-slate-100 h-32">
                <div className="text-xs font-semibold text-slate-700 mb-2">
                  Weekly appointments
                </div>
                <div className="flex items-end gap-1 h-20">
                  {[40, 65, 55, 85, 70, 90, 35].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      whileInView={{ height: `${h}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.4 + i * 0.06, duration: 0.5 }}
                      className="flex-1 bg-gradient-to-t from-brand-500 to-brand-400 rounded-t-md"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------- Main Landing ---------- */
export default function Landing() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 25,
    restDelta: 0.001,
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(0);

  const specialties = [
    { label: "Cardiology", icon: FiHeart },
    { label: "Dermatology", icon: FiActivity },
    { label: "Pediatrics", icon: FiUsers },
    { label: "Orthopedics", icon: FiTrendingUp },
    { label: "Neurology", icon: FiZap },
    { label: "Gynecology", icon: FiShield },
    { label: "Radiology", icon: FiFileText },
    { label: "General Medicine", icon: FiAward },
    { label: "Psychiatry", icon: FiMessageCircle },
    { label: "Dentistry", icon: FiCheck },
  ];

  const faqs = [
    {
      q: "How secure is my medical data?",
      a: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We use role-based access control, JWT authentication, and are architected for HIPAA compliance.",
    },
    {
      q: "Is MediCare free for patients?",
      a: "Yes — patient accounts are free forever. You pay only for the medical consultations and services you book through verified providers.",
    },
    {
      q: "Can I upload old paper records?",
      a: "Absolutely. Upload PDFs, scans, or photos and our system organizes them chronologically. Share with any doctor in one click.",
    },
    {
      q: "Which specialties are supported?",
      a: "We currently support 10+ specialties including cardiology, dermatology, pediatrics, orthopedics, neurology, gynecology, radiology and more — with new ones added monthly.",
    },
    {
      q: "Is there a mobile app?",
      a: "Our web app is fully responsive and works great on mobile. Native iOS and Android apps are launching in Q2 2026.",
    },
  ];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Scroll progress */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-brand-600 via-emerald-500 to-brand-600 z-[60] origin-left"
      />

      {/* Navigation */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-50 bg-white/75 backdrop-blur-xl border-b border-slate-200/60"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {[
              { l: "Features", h: "#features" },
              { l: "Solutions", h: "#solutions" },
              { l: "Numbers", h: "#stats" },
              { l: "Reviews", h: "#testimonials" },
              { l: "FAQ", h: "#faq" },
            ].map((x) => (
              <a
                key={x.h}
                href={x.h}
                className="px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              >
                {x.l}
              </a>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-2">
            <Link to="/login" className="btn-ghost">
              Log in
            </Link>
            <Link to="/register" className="btn-primary">
              Get started <FiArrowRight />
            </Link>
          </div>
          <button
            className="md:hidden btn-ghost !px-2.5 !py-2"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-slate-200 bg-white overflow-hidden"
            >
              <div className="p-4 space-y-1">
                {[
                  { l: "Features", h: "#features" },
                  { l: "Solutions", h: "#solutions" },
                  { l: "Numbers", h: "#stats" },
                  { l: "Reviews", h: "#testimonials" },
                  { l: "FAQ", h: "#faq" },
                ].map((x) => (
                  <a
                    key={x.h}
                    href={x.h}
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100"
                  >
                    {x.l}
                  </a>
                ))}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link to="/login" className="btn-ghost">
                    Log in
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Get started
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* HERO */}
      <section className="relative isolate">
        <AmbientMesh />
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-14 pb-28 md:pt-20 md:pb-32 grid lg:grid-cols-[1.1fr_1fr] gap-14 lg:gap-12 items-center">
          {/* Left — cleaner, more focused */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.a
              href="#features"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              whileHover={{ y: -2 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur ring-1 ring-slate-200 shadow-sm px-3 py-1.5 text-xs font-semibold text-slate-700 mb-7"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-600 to-emerald-500 px-2 py-0.5 text-white">
                NEW
              </span>
              Health timeline & e-prescriptions
              <FiArrowRight className="w-3.5 h-3.5" />
            </motion.a>

            <h1 className="text-[44px] md:text-6xl lg:text-[72px] font-extrabold tracking-[-0.03em] text-slate-900 leading-[0.98]">
              Your health,
              <br />
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-brand-600 via-emerald-500 to-brand-600 bg-[length:200%_100%] bg-clip-text text-transparent animate-gradient">
                  reimagined
                </span>
                <motion.svg
                  viewBox="0 0 300 12"
                  className="absolute -bottom-1 left-0 w-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <motion.path
                    d="M2 9 Q 75 2, 150 7 T 298 5"
                    fill="none"
                    stroke="url(#heroUnderline)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, delay: 0.8, ease: "easeOut" }}
                  />
                  <defs>
                    <linearGradient id="heroUnderline">
                      <stop offset="0%" stopColor="#2570eb" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </motion.svg>
              </span>
              .
            </h1>

            <p className="mt-6 text-lg text-slate-600 max-w-lg leading-relaxed">
              Book appointments, track records, and manage prescriptions on a
              secure, doctor-approved platform.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/register"
                  className="btn-primary !px-6 !py-3.5 text-base shadow-soft"
                >
                  Start free <FiArrowRight />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <a
                  href="#how"
                  className="btn-ghost !px-6 !py-3.5 text-base gap-2.5"
                >
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white grid place-items-center">
                    <FiPlay className="w-3 h-3 translate-x-[1px]" />
                  </span>
                  Watch demo
                </a>
              </motion.div>
            </div>

            {/* Single clean trust row — no fake reviewer avatars */}
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <FiShield className="text-emerald-500" />
                <span className="font-medium text-slate-700">HIPAA-ready</span>
              </div>
              <div className="flex items-center gap-2">
                <FiLock className="text-brand-600" />
                <span className="font-medium text-slate-700">End-to-end encrypted</span>
              </div>
              <div className="flex items-center gap-2">
                <FiZap className="text-amber-500" />
                <span className="font-medium text-slate-700">Setup in 2 minutes</span>
              </div>
            </div>
          </motion.div>

          {/* Right — single device mockup with live motion inside */}
          <div className="relative min-h-[560px] flex items-center justify-center">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* Marquee */}
      <Marquee items={specialties} />

      {/* STATS */}
      <section id="stats" className="py-24 bg-gradient-to-b from-white via-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              By the numbers
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Trusted at scale
            </h2>
            <p className="text-slate-600 mt-4 text-lg">
              Healthcare delivered reliably, every single day.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: FiUsers, v: 10000, s: "+", l: "Happy patients", c: "from-brand-500 to-brand-700", bg: "bg-brand-50" },
              { icon: FiAward, v: 250, s: "+", l: "Verified doctors", c: "from-emerald-500 to-emerald-700", bg: "bg-emerald-50" },
              { icon: FiCalendar, v: 45000, s: "+", l: "Appointments booked", c: "from-violet-500 to-violet-700", bg: "bg-violet-50" },
              { icon: FiClock, v: 99, s: "%", l: "Uptime SLA", c: "from-amber-500 to-amber-600", bg: "bg-amber-50" },
            ].map((s, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className={`relative overflow-hidden rounded-3xl ${s.bg} border border-slate-200/60 p-7 text-center group`}
              >
                <motion.div
                  className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${s.c} opacity-10 blur-2xl group-hover:opacity-20 transition`}
                />
                <div
                  className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${s.c} text-white grid place-items-center mx-auto mb-5 shadow-soft`}
                >
                  <s.icon className="w-6 h-6" />
                </div>
                <div className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                  <AnimatedNumber value={s.v} suffix={s.s} />
                </div>
                <div className="text-sm text-slate-600 mt-2 font-medium">{s.l}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES — Bento */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div {...fadeUp} className="max-w-2xl mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
              Features
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Everything you need for{" "}
              <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">
                modern healthcare
              </span>
            </h2>
            <p className="text-slate-600 mt-4 text-lg">
              Purpose-built for clinics, hospitals and independent practitioners.
            </p>
          </motion.div>

          {/* Bento grid */}
          <div className="grid md:grid-cols-6 gap-5">
            {/* Large: Smart Appointments */}
            <BentoCard
              className="md:col-span-3 md:row-span-2"
              title="Smart Appointments"
              description="Real-time availability, one-click booking, and automatic SMS + email reminders that reduce no-shows by 40%."
              icon={FiCalendar}
              gradient="from-brand-500 to-brand-700"
              delay={0}
            >
              <div className="mt-auto rounded-2xl bg-gradient-to-br from-brand-50 to-emerald-50 p-4 border border-brand-100">
                <div className="text-xs font-semibold text-slate-600 mb-3">
                  Available slots today
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {["09:30", "10:00", "11:30", "14:00", "15:30", "16:00", "17:00", "18:30"].map(
                    (t, i) => (
                      <motion.button
                        key={t}
                        whileHover={{ scale: 1.08 }}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.04 }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-semibold ${
                          i === 2 || i === 5
                            ? "bg-slate-200 text-slate-400 line-through"
                            : "bg-white text-brand-700 hover:bg-brand-600 hover:text-white ring-1 ring-brand-200"
                        }`}
                      >
                        {t}
                      </motion.button>
                    )
                  )}
                </div>
              </div>
            </BentoCard>

            {/* Digital Records */}
            <BentoCard
              className="md:col-span-3"
              title="Digital Records"
              description="Store, share and preview reports with end-to-end privacy. Supports PDF, DICOM, images."
              icon={FiFileText}
              gradient="from-emerald-500 to-emerald-700"
              delay={0.1}
            />

            {/* e-Prescriptions */}
            <BentoCard
              className="md:col-span-3"
              title="e-Prescriptions"
              description="Structured medicines, dosage and duration — no more illegible scribbles."
              icon={FiCheck}
              gradient="from-violet-500 to-violet-700"
              delay={0.2}
            />

            {/* Secure */}
            <BentoCard
              className="md:col-span-2"
              title="Secure by default"
              description="JWT auth, RBAC, encrypted uploads."
              icon={FiShield}
              gradient="from-rose-500 to-rose-700"
              delay={0.3}
            />

            {/* Timeline */}
            <BentoCard
              className="md:col-span-2"
              title="Health Timeline"
              description="Every visit, test and prescription in one clean feed."
              icon={FiActivity}
              gradient="from-amber-500 to-amber-600"
              delay={0.4}
            />

            {/* Analytics */}
            <BentoCard
              className="md:col-span-2"
              title="Live Analytics"
              description="Revenue, patient flow, specialty mix — all real-time."
              icon={FiTrendingUp}
              gradient="from-brand-500 to-violet-600"
              delay={0.5}
            />
          </div>
        </div>
      </section>

      {/* SOLUTIONS / Roles */}
      <section id="solutions" className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 30%, rgba(59,141,246,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(16,185,129,0.3) 0%, transparent 50%)",
            }}
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-white/10 text-white ring-1 ring-white/20">
              For every role
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight">
              Built for the way you work
            </h2>
            <p className="mt-4 text-lg text-white/70">
              Patient, doctor, or admin — each gets a tailored experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                role: "Patient",
                desc: "Book, track and own your health journey.",
                items: ["Instant appointment booking", "Upload & share records", "e-Prescriptions", "Health timeline"],
                icon: FiUsers,
                gradient: "from-brand-500 to-brand-700",
              },
              {
                role: "Doctor",
                desc: "Focus on care, we handle the ops.",
                items: ["Appointment approvals", "Patient history", "Digital prescriptions", "Availability slots"],
                icon: FiAward,
                gradient: "from-emerald-500 to-emerald-700",
              },
              {
                role: "Admin",
                desc: "Command your entire organization.",
                items: ["Doctor & patient management", "Revenue analytics", "Booking oversight", "Specialty insights"],
                icon: FiDatabase,
                gradient: "from-violet-500 to-violet-700",
              },
            ].map((r, i) => (
              <motion.div
                key={r.role}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.15 }}
                whileHover={{ y: -8 }}
                className="relative rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-7 group overflow-hidden"
              >
                <div
                  className={`absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br ${r.gradient} opacity-20 blur-3xl group-hover:opacity-40 transition`}
                />
                <div className="relative">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${r.gradient} text-white grid place-items-center shadow-soft mb-5`}
                  >
                    <r.icon className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-white/60 mb-1">
                    For {r.role.toLowerCase()}s
                  </div>
                  <h3 className="text-2xl font-bold">{r.role}</h3>
                  <p className="text-white/70 mt-2">{r.desc}</p>
                  <ul className="mt-5 space-y-2.5">
                    {r.items.map((it, j) => (
                      <motion.li
                        key={j}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + j * 0.08 }}
                        className="flex items-center gap-2.5 text-sm text-white/90"
                      >
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 ring-1 ring-emerald-400/40 grid place-items-center">
                          <FiCheck className="w-3 h-3 text-emerald-400" />
                        </span>
                        {it}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW */}
      <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-violet-50 text-violet-700 ring-1 ring-violet-100">
              Dashboard
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Beautiful by design
            </h2>
            <p className="text-slate-600 mt-4 text-lg">
              A dashboard that's actually a joy to use.
            </p>
          </motion.div>
          <DashboardPreview />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-700 ring-1 ring-amber-100">
              How it works
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Get started in minutes
            </h2>
            <p className="text-slate-600 mt-4 text-lg">
              Three simple steps to bring your practice online.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-5 relative">
            <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-0.5">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, delay: 0.3 }}
                className="h-full bg-gradient-to-r from-brand-400 via-emerald-400 to-violet-400 origin-left"
              />
            </div>

            {[
              {
                n: "01",
                t: "Create account",
                d: "Sign up as patient, doctor or admin in under 30 seconds.",
                icon: FiUsers,
                c: "from-brand-500 to-brand-700",
              },
              {
                n: "02",
                t: "Book or manage",
                d: "Schedule appointments, upload records, issue prescriptions.",
                icon: FiCalendar,
                c: "from-emerald-500 to-emerald-700",
              },
              {
                n: "03",
                t: "Track & improve",
                d: "Real-time analytics, smart reminders, health insights.",
                icon: FiTrendingUp,
                c: "from-violet-500 to-violet-700",
              },
            ].map((s, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.15 }}
                className="relative text-center"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2, type: "spring", stiffness: 180 }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`relative w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br ${s.c} text-white grid place-items-center shadow-xl mb-6 z-10`}
                >
                  <s.icon className="w-8 h-8" />
                  <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white text-slate-900 font-bold text-xs grid place-items-center shadow-md ring-2 ring-white">
                    {s.n}
                  </span>
                </motion.div>
                <h3 className="font-bold text-slate-900 text-xl">{s.t}</h3>
                <p className="text-slate-600 mt-2 max-w-xs mx-auto leading-relaxed">
                  {s.d}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div {...fadeUp} className="max-w-2xl mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-rose-50 text-rose-700 ring-1 ring-rose-100">
              Testimonials
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Loved by patients <br />
              and doctors alike
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                n: "Dr. Aarav Mehta",
                r: "Cardiologist, 12y exp",
                q: "My admin load dropped 60%. Patients love the automatic reminders and I actually get to focus on medicine again.",
                c: "from-brand-500 to-brand-700",
              },
              {
                n: "Sneha Patel",
                r: "Patient since 2025",
                q: "Every report, prescription, and visit in one app. Booking a specialist now takes 30 seconds. Life-changing.",
                c: "from-emerald-500 to-emerald-700",
              },
              {
                n: "City Health Clinic",
                r: "Admin team · 14 doctors",
                q: "The analytics dashboard is a game-changer. We caught a 22% revenue leak in specialty mix within the first month.",
                c: "from-violet-500 to-violet-700",
              },
            ].map((t, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.12 }}
                whileHover={{ y: -6 }}
                className="relative bg-white rounded-3xl p-7 border border-slate-200 shadow-sm hover:shadow-xl transition"
              >
                <div
                  className={`absolute top-7 right-7 w-12 h-12 rounded-2xl bg-gradient-to-br ${t.c} opacity-10 blur-xl`}
                />
                <div className="relative">
                  <div className="flex text-amber-500 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <FiStar key={i} className="fill-current w-4 h-4" />
                    ))}
                  </div>
                  <p className="text-slate-800 text-lg leading-relaxed font-medium">
                    "{t.q}"
                  </p>
                  <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-3">
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(t.n)}`}
                      alt=""
                      className="w-12 h-12 rounded-full ring-2 ring-white"
                    />
                    <div>
                      <div className="font-bold text-slate-900">{t.n}</div>
                      <div className="text-xs text-slate-500">{t.r}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <motion.div {...fadeUp} className="text-center mb-14">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              FAQ
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              Frequently asked
            </h2>
            <p className="text-slate-600 mt-4 text-lg">
              Everything you need to know before getting started.
            </p>
          </motion.div>

          <div className="space-y-3">
            {faqs.map((f, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-brand-200 transition"
              >
                <button
                  onClick={() => setFaqOpen(faqOpen === i ? -1 : i)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-semibold text-slate-900">{f.q}</span>
                  <motion.span
                    animate={{ rotate: faqOpen === i ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="w-8 h-8 rounded-full bg-slate-100 grid place-items-center shrink-0 text-slate-600"
                  >
                    <FiChevronDown />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {faqOpen === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-slate-600 leading-relaxed">
                        {f.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <motion.div
            {...fadeUp}
            className="relative overflow-hidden rounded-[36px] bg-slate-900 p-10 md:p-16 text-white"
          >
            {/* Decorative gradients */}
            <motion.div
              className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-brand-500 to-brand-700 opacity-30 blur-3xl"
              animate={{ scale: [1, 1.15, 1], rotate: [0, 30, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -bottom-40 -left-20 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 opacity-25 blur-3xl"
              animate={{ scale: [1, 1.1, 1], rotate: [0, -30, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            />

            {/* Dots pattern */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />

            <div className="relative text-center max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm ring-1 ring-white/20 px-3 py-1.5 text-xs font-semibold mb-6"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Free forever for patients
              </motion.div>
              <h3 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
                Ready to modernize
                <br />
                your practice?
              </h3>
              <p className="mt-5 text-lg md:text-xl text-white/80 max-w-xl mx-auto">
                Join MediCare today. No credit card. No setup fees. Just better
                healthcare.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 justify-center">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    to="/register"
                    className="btn bg-white text-slate-900 hover:bg-slate-100 !px-7 !py-4 text-base shadow-2xl"
                  >
                    Start free — 2 minutes <FiArrowRight />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    to="/login"
                    className="btn bg-white/10 text-white hover:bg-white/20 ring-1 ring-white/20 !px-7 !py-4 text-base backdrop-blur"
                  >
                    I have an account
                  </Link>
                </motion.div>
              </div>
              <div className="mt-8 flex flex-wrap gap-6 justify-center text-sm text-white/70">
                <div className="flex items-center gap-2">
                  <FiCheck className="text-emerald-400" /> No credit card
                </div>
                <div className="flex items-center gap-2">
                  <FiCheck className="text-emerald-400" /> Cancel anytime
                </div>
                <div className="flex items-center gap-2">
                  <FiCheck className="text-emerald-400" /> 24/7 support
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-50 border-t border-slate-200 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
            <div className="lg:col-span-2">
              <Logo />
              <p className="text-slate-600 mt-4 max-w-sm leading-relaxed">
                The modern healthcare platform trusted by thousands of patients
                and doctors. Book, track, and own your health journey.
              </p>
              <div className="mt-5 flex gap-3">
                {[FiGlobe, FiSmartphone, FiMessageCircle, FiBell].map((I, i) => (
                  <motion.a
                    key={i}
                    href="#"
                    whileHover={{ y: -3 }}
                    className="w-10 h-10 rounded-xl bg-white ring-1 ring-slate-200 grid place-items-center text-slate-600 hover:text-brand-600 hover:ring-brand-200 transition"
                  >
                    <I />
                  </motion.a>
                ))}
              </div>
            </div>
            {[
              {
                title: "Product",
                links: ["Features", "Dashboard", "Pricing", "Changelog"],
              },
              {
                title: "Company",
                links: ["About", "Careers", "Blog", "Press"],
              },
              {
                title: "Support",
                links: ["Help center", "Contact", "Privacy", "Terms"],
              },
            ].map((col, i) => (
              <div key={i}>
                <div className="font-bold text-slate-900 mb-4">{col.title}</div>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="text-sm text-slate-600 hover:text-brand-600 transition"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <div>© {new Date().getFullYear()} MediCare. All rights reserved.</div>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-slate-900">Privacy</a>
              <a href="#" className="hover:text-slate-900">Terms</a>
              <a href="#" className="hover:text-slate-900">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

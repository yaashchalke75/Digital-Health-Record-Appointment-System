import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiUser, FiLogOut, FiChevronDown } from "react-icons/fi";
import Avatar from "../ui/Avatar.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const goProfile = () => {
    setOpen(false);
    navigate(`/${user?.role}/profile`);
  };

  const doLogout = () => {
    setOpen(false);
    logout();
    navigate("/login");
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-full pl-1 pr-2.5 py-1 hover:bg-slate-100 transition group"
      >
        <Avatar
          name={user?.name}
          src={user?.avatar}
          size={36}
          ringClass="ring-2 ring-brand-100"
        />
        <div className="hidden sm:block text-right leading-tight pr-1">
          <div className="text-sm font-semibold text-slate-800 max-w-[140px] truncate">
            {user?.name}
          </div>
          <div className="text-xs text-slate-500 capitalize">{user?.role}</div>
        </div>
        <FiChevronDown
          className={`hidden sm:block text-slate-400 transition ${
            open ? "rotate-180 text-slate-700" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50"
          >
            <div className="p-4 bg-gradient-to-br from-brand-50 to-emerald-50 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <Avatar
                  name={user?.name}
                  src={user?.avatar}
                  size={48}
                  ringClass="ring-2 ring-white"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {user?.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {user?.email}
                  </div>
                  <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-100/70 rounded-full px-2 py-0.5">
                    {user?.role}
                  </span>
                </div>
              </div>
            </div>
            <div className="p-1.5">
              <button
                onClick={goProfile}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left text-sm font-medium text-slate-700 transition"
              >
                <span className="w-8 h-8 rounded-lg bg-slate-100 grid place-items-center text-slate-500">
                  <FiUser />
                </span>
                View profile
              </button>
              <button
                onClick={doLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-50 hover:text-rose-700 text-left text-sm font-medium text-slate-700 transition"
              >
                <span className="w-8 h-8 rounded-lg bg-rose-50 grid place-items-center text-rose-600">
                  <FiLogOut />
                </span>
                Log out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

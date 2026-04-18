import { NavLink } from "react-router-dom";
import Logo from "../ui/Logo.jsx";
import { navByRole } from "../../utils/nav.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const items = navByRole[user?.role] || [];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 shrink-0 bg-white border-r border-slate-200 transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="h-16 px-5 flex items-center border-b border-slate-100">
          <Logo />
        </div>

        <div className="px-3 py-5">
          <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            {user?.role} panel
          </div>
          <nav className="flex flex-col gap-1">
            {items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`w-8 h-8 grid place-items-center rounded-lg ${
                        isActive
                          ? "bg-brand-600 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-white"
                      }`}
                    >
                      <Icon />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}

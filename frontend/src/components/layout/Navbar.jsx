import { FiBell, FiMenu } from "react-icons/fi";
import GlobalSearch from "./GlobalSearch.jsx";
import ProfileMenu from "./ProfileMenu.jsx";

export default function Navbar({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-20 h-16 bg-white/80 backdrop-blur border-b border-slate-200">
      <div className="h-full px-4 md:px-6 flex items-center gap-3">
        <button
          className="lg:hidden btn-ghost !px-2.5 !py-2"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <FiMenu />
        </button>

        <GlobalSearch />

        {/* Spacer to push profile fully right on wide screens */}
        <div className="flex-1" />

        <button
          className="relative btn-ghost !px-2.5 !py-2"
          aria-label="Notifications"
        >
          <FiBell />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <ProfileMenu />
      </div>
    </header>
  );
}

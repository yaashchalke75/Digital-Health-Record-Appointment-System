import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center p-6 bg-slate-50">
      <div className="text-center">
        <div className="text-7xl font-extrabold bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">
          404
        </div>
        <div className="mt-2 text-lg font-semibold text-slate-800">
          Page not found
        </div>
        <p className="text-slate-500 mt-1 max-w-sm mx-auto">
          The page you’re looking for has been moved or doesn’t exist.
        </p>
        <Link to="/" className="btn-primary inline-flex mt-6">
          Return home
        </Link>
      </div>
    </div>
  );
}

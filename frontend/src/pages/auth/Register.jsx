import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiArrowRight, FiAlertCircle, FiCheck } from "react-icons/fi";
import Logo from "../../components/ui/Logo.jsx";
import PasswordInput from "../../components/ui/PasswordInput.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { extractError } from "../../services/api.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // Role is forced to "patient" server-side. Doctors are created by admin only.
      const u = await register(form);
      navigate(`/${u.role}`);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 md:p-10 bg-slate-50 order-2 lg:order-1">
        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md card p-8"
        >
          <div className="lg:hidden mb-6">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create a patient account</h1>
          <p className="text-sm text-slate-500 mt-1">
            Book appointments and manage your health with MediCare.
          </p>

          {error && (
            <div className="mt-5 flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-6 space-y-4">
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input pl-9"
                  placeholder="Aarav Mehta"
                  autoComplete="name"
                />
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input pl-9"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <PasswordInput
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-6"
          >
            {loading ? "Creating..." : (
              <>
                Create account <FiArrowRight />
              </>
            )}
          </button>

          <div className="text-sm text-slate-500 mt-5 text-center">
            Already registered?{" "}
            <Link to="/login" className="text-brand-700 font-semibold">
              Sign in
            </Link>
          </div>
          <div className="text-xs text-slate-400 mt-2 text-center">
            Doctor? Please contact the admin to get your account.
          </div>
        </motion.form>
      </div>

      <div className="hidden lg:flex relative bg-gradient-to-br from-emerald-600 to-brand-700 text-white p-12 overflow-hidden order-1 lg:order-2">
        <div className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-white/10 blur-3xl" />
        <div className="relative max-w-md ml-auto">
          <Logo />
          <h2 className="mt-16 text-4xl font-bold leading-tight">
            Start your
            <br />
            health journey.
          </h2>
          <p className="mt-4 text-white/85">
            One account for appointments, records, prescriptions and health
            insights — across all your providers.
          </p>
          <ul className="mt-8 space-y-3 text-white/90">
            {[
              "Instant appointment booking",
              "Upload and share medical records",
              "Digital prescriptions",
              "Personal health timeline",
            ].map((x) => (
              <li key={x} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-white/20 grid place-items-center">
                  <FiCheck />
                </span>
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

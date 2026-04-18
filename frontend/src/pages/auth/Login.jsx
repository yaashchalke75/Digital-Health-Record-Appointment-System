import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMail, FiArrowRight, FiAlertCircle, FiShield } from "react-icons/fi";
import Logo from "../../components/ui/Logo.jsx";
import PasswordInput from "../../components/ui/PasswordInput.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { extractError } from "../../services/api.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const u = await login(form);
      navigate(`/${u.role}`);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative bg-gradient-to-br from-brand-600 to-brand-800 text-white p-12 overflow-hidden">
        <div className="absolute -bottom-24 -right-24 w-[480px] h-[480px] rounded-full bg-white/10 blur-3xl" />
        <div className="relative max-w-md">
          <Logo />
          <h2 className="mt-16 text-4xl font-bold leading-tight">
            Welcome back.
            <br />
            Your care, continued.
          </h2>
          <p className="mt-4 text-white/80">
            Access records, appointments and prescriptions — all secured by
            role-based access control.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-10 rounded-2xl bg-white/10 ring-1 ring-white/20 p-5 backdrop-blur flex items-start gap-3"
          >
            <FiShield className="mt-1 shrink-0" />
            <div>
              <div className="text-sm font-semibold">Secured by JWT</div>
              <div className="text-xs text-white/75 mt-1">
                Your role is detected automatically based on your account.
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-10 bg-slate-50">
        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md card p-8"
        >
          <div className="lg:hidden mb-6">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter your credentials to continue.
          </p>

          {error && (
            <div className="mt-5 flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-6 space-y-4">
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
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-6"
          >
            {loading ? "Signing in..." : (
              <>
                Sign in <FiArrowRight />
              </>
            )}
          </button>

          <div className="text-sm text-slate-500 mt-5 text-center">
            New patient?{" "}
            <Link to="/register" className="text-brand-700 font-semibold">
              Create an account
            </Link>
          </div>
          <div className="text-xs text-slate-400 mt-2 text-center">
            Doctors: ask the admin for your credentials.
          </div>
          <div className="text-xs text-slate-400 mt-3 text-center">
            <Link to="/" className="hover:underline">← Back to home</Link>
          </div>
        </motion.form>
      </div>
    </div>
  );
}

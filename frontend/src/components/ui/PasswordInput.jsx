import { useState } from "react";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";

/**
 * Password field with a leading lock icon and a trailing eye toggle.
 * Forward-compatible with any extra <input> props (value, onChange, required, minLength, etc.)
 */
export default function PasswordInput({
  value,
  onChange,
  placeholder = "••••••••",
  leadingIcon: LeadingIcon = FiLock,
  className = "",
  ...rest
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      {LeadingIcon && (
        <LeadingIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      )}
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`input ${LeadingIcon ? "pl-9" : ""} pr-10 ${className}`}
        {...rest}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
      >
        {show ? <FiEyeOff /> : <FiEye />}
      </button>
    </div>
  );
}

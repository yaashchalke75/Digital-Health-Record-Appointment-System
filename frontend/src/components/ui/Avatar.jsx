import { useState } from "react";
import { resolveAvatar, initialsOf, gradientFor } from "../../utils/avatar.js";

/**
 * <Avatar name="..." src="..." size={40} shape="circle|square" />
 * Falls back to gradient initials when no src or when img fails to load.
 */
export default function Avatar({
  name = "",
  src,
  size = 40,
  shape = "circle",
  className = "",
  ringClass = "",
}) {
  const [broken, setBroken] = useState(false);
  const url = resolveAvatar(src);
  const rounded = shape === "square" ? "rounded-2xl" : "rounded-full";

  // Font size scales with avatar size
  const fontSize = Math.max(Math.floor(size * 0.38), 10);

  if (url && !broken) {
    return (
      <img
        src={url}
        alt={name}
        width={size}
        height={size}
        onError={() => setBroken(true)}
        style={{ width: size, height: size }}
        className={`${rounded} object-cover bg-slate-100 ${ringClass} ${className}`}
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size, fontSize }}
      className={`${rounded} bg-gradient-to-br ${gradientFor(
        name
      )} text-white font-bold grid place-items-center select-none ${ringClass} ${className}`}
    >
      {initialsOf(name)}
    </div>
  );
}

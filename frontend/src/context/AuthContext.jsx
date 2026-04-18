import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginApi, registerApi, meApi } from "../services/authApi";

const AuthContext = createContext(null);

const TOKEN_KEY = "medicare_token";
const USER_KEY = "medicare_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [booting, setBooting] = useState(!!localStorage.getItem(TOKEN_KEY));

  // On mount: if we have a token, refresh the user to validate it still works.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setBooting(false);
      return;
    }
    meApi()
      .then((u) => {
        setUser(u);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      })
      .finally(() => setBooting(false));
  }, []);

  const persist = (data) => {
    const { token, ...u } = data;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const login = async ({ email, password }) => {
    const data = await loginApi({ email, password });
    return persist(data);
  };

  const register = async ({ name, email, password, role }) => {
    const data = await registerApi({ name, email, password, role });
    return persist(data);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const updateUser = (patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  };

  const value = useMemo(
    () => ({ user, booting, login, register, logout, updateUser }),
    [user, booting]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

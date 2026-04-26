import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Profile, Role } from "@/lib/types";
import { mockProfiles } from "@/lib/mockData";

interface AuthContextValue {
  user: Profile | null;
  login: (email: string, role: Role) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const STORAGE_KEY = "urban-sentinel-user";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<Profile | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { setUser(JSON.parse(raw)); } catch { /* ignore */ }
    }
  }, []);

  const login = (email: string, role: Role) => {
    const existing = mockProfiles.find((p) => p.email === email && p.role === role);
    const profile: Profile = existing ?? {
      id: role === "AUTHORITY" ? "a-demo" : "u-demo",
      full_name: role === "AUTHORITY" ? "Demo Authority" : "Demo Citizen",
      email,
      role,
    };
    setUser(profile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

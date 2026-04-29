import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/lib/types";

export const ProtectedRoute = ({ children, role }: { children: ReactNode; role?: Role }) => {
  const { user, loading, error } = useAuth();
  if (loading) return <div className="p-6 text-sm text-muted-foreground">Loading session...</div>;
  if (error && !user) return <Navigate to="/auth" replace />;
  if (!user) return <Navigate to="/auth" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === "AUTHORITY" ? "/authority" : "/home"} replace />;
  }
  return <>{children}</>;
};

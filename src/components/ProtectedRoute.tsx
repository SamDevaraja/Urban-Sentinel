import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/lib/types";

export const ProtectedRoute = ({ children, role }: { children: ReactNode; role?: Role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === "AUTHORITY" ? "/authority" : "/dashboard"} replace />;
  }
  return <>{children}</>;
};

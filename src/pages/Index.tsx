import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Index = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-6 text-sm text-muted-foreground">Loading session...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return <Navigate to={user.role === "AUTHORITY" ? "/authority" : "/home"} replace />;
};

export default Index;

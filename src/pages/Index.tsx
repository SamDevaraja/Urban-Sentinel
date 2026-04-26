import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Index = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  return <Navigate to={user.role === "AUTHORITY" ? "/authority" : "/dashboard"} replace />;
};

export default Index;

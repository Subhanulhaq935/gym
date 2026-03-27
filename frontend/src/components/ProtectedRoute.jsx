import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowRoles, children }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowRoles && !allowRoles.includes(user?.role)) {
    return <Navigate to={`/${user?.role || "login"}`} replace />;
  }

  return children;
};

export default ProtectedRoute;

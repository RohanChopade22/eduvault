import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import LoadingState from "../ui/LoadingState.jsx";

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState label="Checking session" />;
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return children;
}


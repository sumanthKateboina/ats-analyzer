import { Navigate } from "react-router-dom";
import { getStoredToken } from "../utils/api";

const ProtectedRoute = ({ children }) => {
  const token = getStoredToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../Context/contexts";

export default function ProtectedRoute({ children }) {
  const { isLoggedIn } = useContext(AuthContext);
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

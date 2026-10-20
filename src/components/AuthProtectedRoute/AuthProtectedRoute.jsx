import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../Context/contexts";

// Login/register pages: send already-logged-in users to the feed
export default function AuthProtectedRoute({ children }) {
  const { isLoggedIn } = useContext(AuthContext);
  return !isLoggedIn ? children : <Navigate to="/" replace />;
}

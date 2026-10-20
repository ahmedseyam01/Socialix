import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../../context/contexts";

// Login/register pages: send already-logged-in users to the feed
export default function GuestRoute() {
  const { isLoggedIn } = useContext(AuthContext);
  return isLoggedIn ? <Navigate to="/" replace /> : <Outlet />;
}

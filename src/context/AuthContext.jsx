import { useState, useEffect, useCallback } from "react";
import { AuthContext, DEFAULT_API_AVATAR } from "./contexts";
import { getDecodedTokenProfile } from "../utils/authHelpers";
import { fetchCurrentUser } from "../api/users";
import { isUnauthorized } from "../api/client";
import { clearUserSession, getToken, setToken } from "../utils/session";

function profileFromToken() {
  const decoded = getDecodedTokenProfile();
  return decoded ? { ...decoded, photo: decoded.photo || DEFAULT_API_AVATAR } : null;
}

export default function AuthContextProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => getToken() !== null);
  const [userProfile, setUserProfile] = useState(profileFromToken);
  const [isProfileLoading, setIsProfileLoading] = useState(isLoggedIn);

  const logout = useCallback(() => {
    clearUserSession();
    setIsLoggedIn(false);
    setUserProfile(null);
    setIsProfileLoading(false);
  }, []);

  const login = useCallback((token) => {
    // Drop anything left over from a previous account on this browser
    clearUserSession();
    setToken(token);
    setUserProfile(profileFromToken());
    setIsProfileLoading(true);
    setIsLoggedIn(true);
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;

    fetchCurrentUser()
      .then((fetchedUser) => {
        if (cancelled || !fetchedUser) return;
        setUserProfile((prev) => ({
          ...prev,
          _id: fetchedUser._id || fetchedUser.id || prev?._id,
          id: fetchedUser.id || fetchedUser._id || prev?.id,
          name: fetchedUser.name || fetchedUser.username || prev?.name,
          username: fetchedUser.username || prev?.username,
          email: fetchedUser.email || prev?.email,
          photo: fetchedUser.photo || DEFAULT_API_AVATAR,
        }));
      })
      .catch((err) => {
        // Only an invalid/expired token logs the user out — a slow or offline network
        // keeps the session, and the profile from the token stays on screen
        if (!cancelled && isUnauthorized(err)) logout();
      })
      .finally(() => {
        if (!cancelled) setIsProfileLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, logout]);

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout, userProfile, setUserProfile, isProfileLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

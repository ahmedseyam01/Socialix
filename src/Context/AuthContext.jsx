import { useState, useEffect, useCallback } from "react";
import { AuthContext, DEFAULT_API_AVATAR } from "./contexts";
import { getDecodedTokenProfile } from "../utils/authHelpers";
import { fetchUserProfileAPI } from "../api/users";
import { isUnauthorized } from "../api/client";
import { clearUserSession } from "../utils/session";

function profileFromToken() {
  const decoded = getDecodedTokenProfile();
  return decoded ? { ...decoded, photo: decoded.photo || DEFAULT_API_AVATAR } : null;
}

export default function AuthContextProvider({ children }) {
  const [isLoggedIn, setisLoggedIn] = useState(() => localStorage.getItem("token") != null);
  const [userProfile, setUserProfile] = useState(profileFromToken);
  const [isProfileLoading, setIsProfileLoading] = useState(isLoggedIn);

  const logout = useCallback(() => {
    clearUserSession();
    setisLoggedIn(false);
    setUserProfile(null);
    setIsProfileLoading(false);
  }, []);

  const login = useCallback((token) => {
    // Drop anything left over from a previous account on this browser
    clearUserSession();
    localStorage.setItem("token", token);
    setUserProfile(profileFromToken());
    setIsProfileLoading(true);
    setisLoggedIn(true);
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;

    fetchUserProfileAPI()
      .then((fetchedUser) => {
        if (cancelled || !fetchedUser) return;
        setUserProfile((prev) => ({
          ...prev,
          _id: fetchedUser._id || fetchedUser.id || prev?._id,
          id: fetchedUser.id || fetchedUser._id || prev?.id,
          name: fetchedUser.name || fetchedUser.username || prev?.name,
          username: fetchedUser.username || prev?.username,
          email: fetchedUser.email || prev?.email,
          photo: fetchedUser.photo || fetchedUser.profilePic || fetchedUser.image || DEFAULT_API_AVATAR,
        }));
      })
      .catch((err) => {
        if (cancelled) return;
        // Only an invalid/expired token logs the user out — not a slow or offline network
        if (isUnauthorized(err)) logout();
        else console.warn("Could not refresh user profile:", err.message);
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

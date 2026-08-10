import React, { useContext, useState, useEffect } from "react";
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Skeleton,
} from "@heroui/react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../../Context/AuthContext";
import { ThemeContext } from "../../Context/ThemeContext";
import UserAvatar from "../UserAvatar/UserAvatar";
import { fetchUnreadNotificationsCountApi } from "../Notifications/NotificationsApi";

export default function NavbarComponent() {
  const navigate = useNavigate();
  const { isLoggedIn, setisLoggedIn, userProfile, isProfileLoading } = useContext(AuthContext);
  const { isDarkMode, toggleDarkMode } = useContext(ThemeContext);
  const [unreadCount, setUnreadCount] = useState(0);

  const currentUser = userProfile || { name: "User", username: "user", photo: "" };

  useEffect(() => {
    if (!isLoggedIn) return;
    const getCount = async () => {
      const isAllRead = localStorage.getItem("all_notifications_marked_read") === "true";
      if (isAllRead) {
        setUnreadCount(0);
        return;
      }
      const count = await fetchUnreadNotificationsCountApi();
      let savedReadCount = 0;
      try {
        const savedReadIds = JSON.parse(localStorage.getItem("read_notifications_ids") || "[]");
        savedReadCount = savedReadIds.length;
      } catch (e) {}
      const finalCount = Math.max(0, (count || 0) - savedReadCount);
      setUnreadCount(finalCount);
    };
    getCount();

    window.addEventListener("notifications_read_updated", getCount);
    const interval = setInterval(getCount, 15000);
    return () => {
      window.removeEventListener("notifications_read_updated", getCount);
      clearInterval(interval);
    };
  }, [isLoggedIn]);

  const handleLogoutAction = () => {
    localStorage.removeItem("token");
    setisLoggedIn(false);
  };

  const getNavLinkClass = ({ isActive: isLinkActive }) => {
    const baseClasses = "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 group no-underline";
    const activeClasses = isLinkActive ? "text-[#016630] dark:text-emerald-400 font-extrabold" : "text-gray-500 dark:text-gray-300 hover:text-[#016630] dark:hover:text-emerald-400";
    return `${baseClasses} ${activeClasses}`;
  };

  return (
    <>
      <Navbar className="h-16 bg-white dark:bg-[#080a18] shadow-lg border-b border-gray-100 dark:border-[#12162b]" maxWidth="xl">
        {/* Left Section: Brand Logo */}
        <NavbarBrand>
          <NavLink to="/" className="flex items-center gap-1.5 no-underline">
            <i className="fa-regular fa-comment-dots text-[#016630] dark:text-emerald-400 text-3xl" />
            <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight hidden sm:block">
              {" "}
              <span className="text-[#016630] dark:text-emerald-400 text-3xl">S</span>ocialiX
            </span>
          </NavLink>
        </NavbarBrand>

        {/* Center Section: Navigation Links */}
        <NavbarContent className="flex gap-4 sm:gap-8" justify="center">
          <NavbarItem>
            <NavLink to="/" end className={getNavLinkClass}>
              <i className="fa-regular fa-house text-xl" />
              <span className="font-bold text-[15px] hidden md:block">Home</span>
            </NavLink>
          </NavbarItem>
          <NavbarItem>
            <NavLink to="/notifications" className={getNavLinkClass}>
              <div className="relative flex items-center">
                <i className="fa-regular fa-bell text-xl" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </div>
              <span className="font-bold text-[15px] hidden md:block">Notifications</span>
            </NavLink>
          </NavbarItem>
          <NavbarItem>
            <NavLink to="/profile" className={getNavLinkClass}>
              <i className="fa-regular fa-user text-xl" />
              <span className="font-bold text-[15px] hidden md:block">Profile</span>
            </NavLink>
          </NavbarItem>
        </NavbarContent>

        {/* Right Section: User Profile & Actions */}
        <NavbarContent as="div" justify="end">
          <Dropdown placement="bottom-end" className="p-0 border border-gray-100 shadow-xl rounded-2xl overflow-hidden">
            <DropdownTrigger>
              <div className="flex items-center gap-3 cursor-pointer p-1.5 rounded-full hover:bg-gray-50 transition-all group">
                <UserAvatar user={currentUser} size="sm" showSkeleton />
                <Skeleton isLoaded={!isProfileLoading} className="rounded-lg">
                  <span className="hidden lg:block font-bold text-[15px] text-gray-700 group-hover:text-[#016630] min-w-[60px]">
                    {currentUser.name}
                  </span>
                </Skeleton>
              </div>
            </DropdownTrigger>
            <DropdownMenu aria-label="Profile Actions" className="w-60 p-2" variant="flat">
              <DropdownItem key="profile_header" className="h-14 gap-2 border-b border-gray-50 opacity-100 mb-1" isReadOnly>
                <p className="text-[11px] uppercase tracking-wider text-gray-400 font-bold mb-0.5">Signed in as</p>
                <p className="text-sm font-black text-gray-900">@{currentUser.username}</p>
              </DropdownItem>
              <DropdownItem
                key="dark_mode"
                onClick={toggleDarkMode}
                startContent={
                  <i className={`fa-regular ${isDarkMode ? "fa-sun text-amber-500" : "fa-moon"} w-5 text-base`} />
                }
                className="py-3 rounded-xl font-medium text-gray-600 hover:text-[#016630]"
              >
                <div className="flex items-center justify-between w-full pr-1">
                  <span>{isDarkMode ? "Light Mode" : "Dark Mode"}</span>
                  <div className={`w-8 h-4.5 rounded-full p-0.5 transition-colors ${isDarkMode ? "bg-[#016630]" : "bg-gray-300"}`}>
                    <div className={`w-3.5 h-3.5 rounded-full bg-white shadow-xs transition-transform ${isDarkMode ? "translate-x-3.5" : "translate-x-0"}`} />
                  </div>
                </div>
              </DropdownItem>
              <DropdownItem
                key="my_profile"
                onClick={() => navigate("/profile")}
                startContent={<i className="fa-regular fa-user w-5" />}
                className="py-3 rounded-xl font-medium text-gray-600 hover:text-[#016630]"
              >
                My Profile
              </DropdownItem>
              <DropdownItem
                key="logout"
                color="danger"
                className="py-3 rounded-xl font-bold text-red-500 hover:bg-red-50"
                onClick={handleLogoutAction}
                startContent={<i className="fa-solid fa-arrow-right-from-bracket w-5" />}>
                Log Out
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </NavbarContent>
      </Navbar>
    </>
  );
}

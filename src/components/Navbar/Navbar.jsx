import { useContext, useState, useEffect } from "react";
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
import { AuthContext, ThemeContext } from "../../Context/contexts";
import UserAvatar from "../UserAvatar/UserAvatar";
import { fetchUnreadNotificationsCountApi } from "../../api/notifications";

export default function NavbarComponent() {
  const navigate = useNavigate();
  const { isLoggedIn, logout, userProfile, isProfileLoading } = useContext(AuthContext);
  const { isDarkMode, toggleDarkMode } = useContext(ThemeContext);
  const [unreadCount, setUnreadCount] = useState(0);

  const currentUser = userProfile || { name: "User", username: "user", photo: "" };

  useEffect(() => {
    if (!isLoggedIn) return;
    let ignore = false;
    // The server is the source of truth for the unread badge
    const getCount = async () => {
      const count = await fetchUnreadNotificationsCountApi();
      if (!ignore && count !== null) setUnreadCount(Math.max(0, count));
    };
    getCount();

    window.addEventListener("notifications_read_updated", getCount);
    const interval = setInterval(getCount, 15000);
    return () => {
      ignore = true;
      window.removeEventListener("notifications_read_updated", getCount);
      clearInterval(interval);
    };
  }, [isLoggedIn]);

  const handleLogoutAction = () => {
    // Clears the token and every per-user cache; the route guard then redirects to /login
    logout();
  };

  const getNavLinkClass = ({ isActive: isLinkActive }) => {
    const baseClasses = "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 group no-underline";
    const activeClasses = isLinkActive ? "text-primary-ink font-extrabold" : "text-ink-muted hover:text-primary-ink ";
    return `${baseClasses} ${activeClasses}`;
  };

  return (
    <>
      <Navbar className="h-16 bg-surface shadow-lg border-b border-line" maxWidth="xl">
        {/* Left Section: Brand Logo */}
        <NavbarBrand>
          <NavLink to="/" className="flex items-center gap-1.5 no-underline">
            <i className="fa-regular fa-comment-dots text-primary-ink text-3xl" />
            <span className="text-2xl font-bold text-ink tracking-tight hidden sm:block">
              {" "}
              <span className="text-primary-ink text-3xl">S</span>ocialiX
            </span>
          </NavLink>
        </NavbarBrand>

        {/* Center Section: Navigation Links */}
        <NavbarContent className="flex gap-4 sm:gap-8" justify="center">
          <NavbarItem>
            <NavLink to="/" end className={getNavLinkClass}>
              <i className="fa-regular fa-house text-xl" />
              <span className="font-bold text-md hidden md:block">Home</span>
            </NavLink>
          </NavbarItem>
          <NavbarItem>
            <NavLink to="/notifications" className={getNavLinkClass}>
              <div className="relative flex items-center">
                <i className="fa-regular fa-bell text-xl" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-2xs font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </div>
              <span className="font-bold text-md hidden md:block">Notifications</span>
            </NavLink>
          </NavbarItem>
          <NavbarItem>
            <NavLink to="/profile" className={getNavLinkClass}>
              <i className="fa-regular fa-user text-xl" />
              <span className="font-bold text-md hidden md:block">Profile</span>
            </NavLink>
          </NavbarItem>
        </NavbarContent>

        {/* Right Section: User Profile & Actions */}
        <NavbarContent as="div" justify="end">
          <Dropdown placement="bottom-end" className="p-0 border border-line shadow-xl rounded-2xl overflow-hidden">
            <DropdownTrigger>
              <div className="flex items-center gap-3 cursor-pointer p-1.5 rounded-full hover:bg-surface-muted transition-all group">
                <UserAvatar user={currentUser} size="sm" showSkeleton />
                <Skeleton isLoaded={!isProfileLoading} className="rounded-lg">
                  <span className="hidden lg:block font-bold text-md text-ink-soft group-hover:text-primary-ink min-w-[60px]">
                    {currentUser.name}
                  </span>
                </Skeleton>
              </div>
            </DropdownTrigger>
            <DropdownMenu aria-label="Profile Actions" className="w-60 p-2" variant="flat">
              <DropdownItem key="profile_header" className="h-14 gap-2 border-b border-line opacity-100 mb-1" isReadOnly>
                <p className="text-xs uppercase tracking-wider text-ink-faint font-bold mb-0.5">Signed in as</p>
                <p className="text-sm font-black text-ink">@{currentUser.username}</p>
              </DropdownItem>
              <DropdownItem
                key="dark_mode"
                onClick={toggleDarkMode}
                startContent={
                  <i className={`fa-regular ${isDarkMode ? "fa-sun text-amber-500" : "fa-moon"} w-5 text-base`} />
                }
                className="py-3 rounded-xl font-medium text-ink-soft hover:text-primary-ink"
              >
                <div className="flex items-center justify-between w-full pr-1">
                  <span>{isDarkMode ? "Light Mode" : "Dark Mode"}</span>
                  <div className={`w-8 h-4.5 rounded-full p-0.5 transition-colors ${isDarkMode ? "bg-primary" : "bg-line-strong"}`}>
                    <div className={`w-3.5 h-3.5 rounded-full bg-surface shadow-xs transition-transform ${isDarkMode ? "translate-x-3.5" : "translate-x-0"}`} />
                  </div>
                </div>
              </DropdownItem>
              <DropdownItem
                key="my_profile"
                onClick={() => navigate("/profile")}
                startContent={<i className="fa-regular fa-user w-5" />}
                className="py-3 rounded-xl font-medium text-ink-soft hover:text-primary-ink"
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

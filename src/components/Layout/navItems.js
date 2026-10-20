// Single source for app navigation — used by the desktop sidebar and the mobile bottom bar
export const MAIN_NAV = [
  { to: "/", label: "Home", icon: "fa-solid fa-house", end: true },
  { to: "/suggestions", label: "Community", icon: "fa-solid fa-users" },
  { to: "/my-posts", label: "My Posts", icon: "fa-regular fa-image" },
  { to: "/saved", label: "Saved", icon: "fa-regular fa-bookmark" },
];

export const QUICK_LINKS = [
  { to: "/profile?tab=settings", label: "Privacy Settings", icon: "fa-solid fa-shield-halved", color: "text-blue-400" },
  { to: "/help", label: "Help Center", icon: "fa-regular fa-circle-question", color: "text-purple-400" },
  { to: "/report", label: "Report a Problem", icon: "fa-regular fa-flag", color: "text-red-400" },
];

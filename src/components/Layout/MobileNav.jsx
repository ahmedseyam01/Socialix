import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { MAIN_NAV, QUICK_LINKS } from "./navItems";

/**
 * Bottom tab bar for phones and tablets (the sidebar is desktop-only).
 * "More" opens a sheet with the quick links.
 */
export default function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const [lastPath, setLastPath] = useState(location.pathname);

  // Close the sheet whenever the route changes
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setMoreOpen(false);
  }

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (event) => event.key === "Escape" && setMoreOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [moreOpen]);

  const moreIsActive = QUICK_LINKS.some((item) => location.pathname === item.to.split("?")[0] && item.to !== "/profile?tab=settings");

  return (
    <>
      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setMoreOpen(false)} aria-hidden="true" />
      )}

      {moreOpen && (
        <div
          id="mobile-more-menu"
          role="menu"
          className="lg:hidden fixed left-3 right-3 bottom-[76px] z-50 bg-surface border border-line rounded-card shadow-xl p-2 animate-appearance-in"
        >
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              role="menuitem"
              className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-md font-semibold text-ink-soft hover:bg-surface-muted no-underline"
            >
              <i className={`${item.icon} ${item.color} w-5 text-center`} aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </div>
      )}

      <nav
        aria-label="Main"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-surface border-t border-line shadow-[0_-4px_20px_rgb(0_0_0/0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="grid grid-cols-5 list-none m-0 p-0">
          {MAIN_NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 h-16 text-2xs font-bold no-underline transition-colors ${
                    isActive ? "text-primary-ink" : "text-ink-faint hover:text-ink-soft"
                  }`
                }
              >
                <i className={`${item.icon} text-lg`} aria-hidden="true" />
                {item.label}
              </NavLink>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-expanded={moreOpen}
              aria-controls="mobile-more-menu"
              className={`w-full flex flex-col items-center justify-center gap-1 h-16 text-2xs font-bold bg-transparent border-0 cursor-pointer transition-colors ${
                moreOpen || moreIsActive ? "text-primary-ink" : "text-ink-faint hover:text-ink-soft"
              }`}
            >
              <i className={`fa-solid ${moreOpen ? "fa-xmark" : "fa-bars"} text-lg`} aria-hidden="true" />
              More
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}

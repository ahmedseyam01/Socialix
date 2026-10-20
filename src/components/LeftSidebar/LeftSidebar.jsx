import { NavLink, Link } from "react-router-dom";
import Card from "../ui/Card";
import { MAIN_NAV, QUICK_LINKS } from "../Layout/navItems";

export default function LeftSidebar() {
  return (
    <aside className="w-full flex flex-col gap-4 sticky top-20">
      <Card as="nav" padded={false} aria-label="Main" className="p-3 flex flex-col gap-1">
        {MAIN_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-colors no-underline group ${
                isActive ? "bg-primary-soft text-primary-ink font-extrabold" : "text-ink-muted hover:bg-surface-muted hover:text-primary-ink"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <i
                  className={`${item.icon} text-xl w-6 text-center transition-transform group-hover:scale-110 ${isActive ? "text-primary-ink" : "text-ink-faint"}`}
                  aria-hidden="true"
                />
                <span className="font-bold text-md">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </Card>

      <Card padded={false} className="p-5">
        <h2 className="text-xs font-black uppercase tracking-widest text-ink-faint mb-4 px-1">Quick Links</h2>
        <div className="flex flex-col gap-1">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="flex items-center gap-3 text-ink-muted hover:text-primary-ink hover:bg-surface-muted px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors group no-underline"
            >
              <i className={`${item.icon} ${item.color} text-base w-5 text-center transition-transform group-hover:scale-110`} aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </div>
      </Card>
    </aside>
  );
}

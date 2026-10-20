import { useEffect, useRef, useState } from "react";

/**
 * "⋯" menu for a post or comment. Keyboard accessible: Enter/Space opens it,
 * Escape or a click outside closes it.
 * items: [{ label, icon, onSelect, danger? }]
 */
export default function PostMenu({ items, label = "Post options" }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (event.type === "keydown" && event.key !== "Escape") return;
      if (event.type === "mousedown" && containerRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="w-8 h-8 rounded-full flex items-center justify-center text-ink-faint hover:text-ink-soft hover:bg-surface-muted bg-transparent border-0 cursor-pointer transition-colors"
      >
        <i className="fa-solid fa-ellipsis text-lg" aria-hidden="true" />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-10 z-50 w-44 bg-surface rounded-2xl shadow-xl border border-line py-1.5 animate-appearance-in">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`w-full text-left px-4 py-2.5 text-sm font-bold flex items-center gap-2.5 transition-colors cursor-pointer bg-transparent border-0 ${
                item.danger
                  ? "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  : "text-ink-soft hover:bg-surface-muted"
              }`}
            >
              <i className={item.icon} aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

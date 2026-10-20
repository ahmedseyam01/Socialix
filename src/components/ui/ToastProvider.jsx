import { useCallback, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ToastContext } from "./toastContext";

const DURATION_MS = 3500;

const VARIANTS = {
  success: { icon: "fa-circle-check", iconClass: "text-green-500", label: "Success" },
  error: { icon: "fa-circle-exclamation", iconClass: "text-red-500", label: "Error" },
  info: { icon: "fa-circle-info", iconClass: "text-blue-500", label: "Info" },
};

// One toast system for the whole app: same look, same place (below the navbar), same timing
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (variant, message) => {
      if (!message) return;
      const id = ++nextId.current;
      // Replace an identical visible toast instead of stacking duplicates
      setToasts((current) => [...current.filter((t) => t.message !== message), { id, variant, message }].slice(-3));
      setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (message) => show("success", message),
      error: (message) => show("error", message),
      info: (message) => show("info", message),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div
          aria-live="polite"
          aria-atomic="false"
          className="fixed top-20 right-4 left-4 sm:left-auto z-[100000] flex flex-col items-end gap-2 pointer-events-none"
        >
          {toasts.map((toast) => {
            const variant = VARIANTS[toast.variant];
            return (
              <div
                key={toast.id}
                role={toast.variant === "error" ? "alert" : "status"}
                className="pointer-events-auto w-full sm:w-auto sm:max-w-md flex items-center gap-3 px-4 py-3 rounded-2xl bg-surface border border-line shadow-xl text-sm font-semibold text-ink animate-appearance-in"
              >
                <i className={`fa-solid ${variant.icon} ${variant.iconClass} text-lg shrink-0`} aria-hidden="true" />
                <span className="sr-only">{variant.label}:</span>
                <p className="flex-1 m-0">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-ink-faint hover:text-ink hover:bg-surface-hover bg-transparent border-0 cursor-pointer"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

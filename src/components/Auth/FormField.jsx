import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { rowVariants } from "./authMotion";

/**
 * Text / select field with a leading icon and an inline error.
 * Pass react-hook-form's `register("name")` result as `registration`.
 * The label is visually hidden (the design uses placeholders) but read by screen readers.
 * Password fields get a show/hide button; `isValid` shows a check mark.
 */
export default function FormField({
  as: Tag = "input",
  label,
  icon,
  error,
  isDirty = false,
  isValid = false,
  registration,
  className = "",
  overlay,
  type,
  children,
  ...inputProps
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === "password";

  const stateClass = error
    ? "border-red-500 focus-within:border-red-500 focus-within:ring-red-500/15"
    : isDirty
      ? "border-primary focus-within:border-primary focus-within:ring-primary-ink/15"
      : "border-line-strong focus-within:border-primary focus-within:ring-primary-ink/15";
  const iconClass = error ? "text-red-500" : "text-ink-faint group-focus-within:text-primary-ink";
  const paddingClass = isPassword ? "pr-18" : isValid ? "pr-11" : "pr-4";

  return (
    <motion.div variants={rowVariants} className="flex flex-col w-full min-w-0">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="group relative w-full min-w-0">
        <i
          className={`${icon} ${iconClass} pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 z-10 transition duration-300 group-focus-within:scale-110 motion-reduce:transition-none`}
          aria-hidden="true"
        />
        <Tag
          id={id}
          type={isPassword && isRevealed ? "text" : type}
          placeholder={Tag === "input" ? label : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full min-w-0 rounded-xl border bg-surface-muted py-3 pl-11 ${paddingClass} text-sm text-ink outline-none transition-[background-color,border-color,box-shadow] duration-300 focus-within:bg-surface focus-within:ring-4 ${stateClass} ${className}`}
          {...registration}
          {...inputProps}>
          {children}
        </Tag>
        {overlay}

        <AnimatePresence initial={false}>
          {isValid && (
            <motion.span
              key="valid"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 24 }}
              className={`pointer-events-none absolute inset-y-0 flex items-center text-primary-ink ${isPassword ? "right-11" : "right-4"}`}
              aria-hidden="true">
              <i className="fa-solid fa-circle-check" />
            </motion.span>
          )}
        </AnimatePresence>

        {isPassword && (
          <button
            type="button"
            onClick={() => setIsRevealed((prev) => !prev)}
            aria-label={`Show ${label.toLowerCase()}`}
            aria-pressed={isRevealed}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-xl text-ink-faint hover:text-primary-ink transition-colors cursor-pointer">
            <i
              className={`fa-regular ${isRevealed ? "fa-eye-slash" : "fa-eye"}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden">
            <p id={errorId} className="text-red-500 text-xs pt-1 text-left font-medium">
              {error}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

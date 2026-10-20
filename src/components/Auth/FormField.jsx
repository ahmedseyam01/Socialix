import { useId } from "react";

/**
 * Text / select field with a leading icon and an inline error.
 * Pass react-hook-form's `register("name")` result as `registration`.
 * The label is visually hidden (the design uses placeholders) but read by screen readers.
 */
export default function FormField({
  as: Tag = "input",
  label,
  icon,
  error,
  isDirty = false,
  registration,
  className = "",
  overlay,
  children,
  ...inputProps
}) {
  const id = useId();
  const errorId = `${id}-error`;

  const stateClass = error
    ? "border-red-500 focus:border-red-500"
    : isDirty
      ? "border-primary focus:border-primary"
      : "border-line-strong focus:border-primary";

  return (
    <div className="flex flex-col w-full min-w-0">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative w-full min-w-0">
        <i className={`${icon} pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint z-10`} aria-hidden="true" />
        <Tag
          id={id}
          placeholder={Tag === "input" ? label : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full min-w-0 rounded-xl border bg-surface-muted py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors duration-300 focus:bg-surface ${stateClass} ${className}`}
          {...registration}
          {...inputProps}
        >
          {children}
        </Tag>
        {overlay}
      </div>
      {error && (
        <p id={errorId} className="text-red-500 text-xs mt-1 text-left font-medium">
          {error}
        </p>
      )}
    </div>
  );
}

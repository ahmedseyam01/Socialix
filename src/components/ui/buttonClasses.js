const BASE =
  "inline-flex items-center justify-center gap-2 font-bold rounded-xl transition-colors border cursor-pointer no-underline disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]";

const VARIANTS = {
  primary: "bg-primary hover:bg-primary-hover text-white border-transparent shadow-sm",
  secondary: "bg-surface hover:bg-surface-hover text-ink border-line",
  ghost: "bg-transparent hover:bg-surface-hover text-ink-muted hover:text-ink border-transparent",
  danger: "bg-red-500 hover:bg-red-600 text-white border-transparent",
  "danger-outline":
    "bg-transparent text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 border-red-200 dark:border-red-900/50",
};

const SIZES = {
  sm: "text-xs px-3 py-1.5",
  md: "text-sm px-5 py-2.5",
  lg: "text-md px-6 py-3",
};

export function buttonClasses({ variant = "primary", size = "md", fullWidth = false, className = "" } = {}) {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`.trim();
}

import { Link } from "react-router-dom";
import { buttonClasses } from "./buttonClasses";

/** The app's standard action button. Pass `to` to render a router link styled as a button. */
export default function Button({
  variant,
  size,
  fullWidth,
  className,
  isLoading = false,
  icon,
  to,
  type = "button",
  disabled,
  children,
  ...props
}) {
  const classes = buttonClasses({ variant, size, fullWidth, className });
  const content = (
    <>
      {isLoading ? (
        <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
      ) : (
        icon && <i className={icon} aria-hidden="true" />
      )}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled || isLoading} aria-busy={isLoading || undefined} {...props}>
      {content}
    </button>
  );
}

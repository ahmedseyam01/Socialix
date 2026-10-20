import Card from "./Card";

/** Page title banner used at the top of feed-style pages (My Posts, Saved, Help, Report...). */
export default function PageHeader({ icon, iconClassName = "bg-primary-soft text-primary-ink", title, subtitle, actions, children }) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {icon && (
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${iconClassName}`}>
              <i className={icon} aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-2xl font-black text-ink tracking-tight m-0">{title}</h1>
            {subtitle && <p className="text-ink-muted text-sm font-medium m-0">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
      {children}
    </Card>
  );
}

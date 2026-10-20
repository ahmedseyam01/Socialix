/** Friendly "nothing here yet" card with an optional call to action. */
export default function EmptyState({ icon, title, text, action }) {
  return (
    <div className="bg-surface rounded-3xl shadow-sm border border-line p-12 text-center flex flex-col items-center justify-center">
      <div className="w-20 h-20 rounded-full bg-primary-soft text-primary-ink flex items-center justify-center text-3xl mb-4 border border-primary-line">
        <i className={icon} aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold text-ink mb-2">{title}</h3>
      {text && <p className="text-ink-muted text-sm max-w-md mb-6 leading-relaxed">{text}</p>}
      {action}
    </div>
  );
}

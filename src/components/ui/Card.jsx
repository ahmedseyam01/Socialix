/** Standard content card: surface background, card radius, hairline border. */
export default function Card({ as: Tag = "div", className = "", padded = true, children, ...props }) {
  return (
    <Tag className={`bg-surface rounded-card border border-line shadow-sm ${padded ? "p-6" : ""} ${className}`} {...props}>
      {children}
    </Tag>
  );
}

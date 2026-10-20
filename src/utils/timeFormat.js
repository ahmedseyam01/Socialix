const UNITS = [
  ["y", 365 * 24 * 3600],
  ["mo", 30 * 24 * 3600],
  ["w", 7 * 24 * 3600],
  ["d", 24 * 3600],
  ["h", 3600],
  ["m", 60],
];

/**
 * Short relative time: "Just now", "5m", "3h", "2w"...
 * With `{ suffix: true }`: "5m ago". `now` is only passed by tests.
 */
export function formatTimeAgo(dateString, { suffix = false, now = Date.now() } = {}) {
  const time = new Date(dateString).getTime();
  if (!dateString || Number.isNaN(time)) return "Just now";

  const seconds = Math.floor((now - time) / 1000);
  const unit = UNITS.find(([, size]) => seconds >= size);
  if (!unit) return "Just now";

  const [label, size] = unit;
  return `${Math.floor(seconds / size)}${label}${suffix ? " ago" : ""}`;
}

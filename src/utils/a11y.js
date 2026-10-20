/**
 * Props that make a non-<button> element (a card, an avatar) behave like a button:
 * reachable with Tab, activated with Enter/Space, announced as a button.
 */
export function asButton(onActivate, label) {
  return {
    role: "button",
    tabIndex: 0,
    ...(label ? { "aria-label": label } : {}),
    onClick: onActivate,
    onKeyDown: (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onActivate(event);
      }
    },
  };
}

/** Close an overlay on Escape (for overlays that aren't built on ui/Modal) */
export const closeOnEscape = (close) => (event) => {
  if (event.key === "Escape") close();
};

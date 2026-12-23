const EASE_OUT = [0.22, 1, 0.36, 1];

/** Form card: fades up, then reveals its rows one after the other. */
export const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE_OUT, delayChildren: 0.15, staggerChildren: 0.06 },
  },
};

/** One row inside the card (title, field, button...). Inherits its state from the card. */
export const rowVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};

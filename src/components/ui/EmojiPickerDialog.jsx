import { lazy, Suspense, useContext } from "react";
import { ThemeContext } from "../../context/contexts";
import { closeOnEscape } from "../../utils/a11y";

// The picker is large, so it's only downloaded the first time someone opens it
const EmojiPicker = lazy(() => import("emoji-picker-react"));

// Match the picker's colors to the app's theme tokens
const PICKER_COLORS =
  "[--epr-highlight-color:var(--primary-ink)] [--epr-hover-bg-color:var(--primary-soft)] [--epr-focus-bg-color:var(--primary-soft)] [--epr-search-border-color:var(--primary-ink)] [--epr-bg-color:var(--surface)] [--epr-category-label-bg-color:var(--surface)]";

/** Emoji picker in an overlay. Closes on backdrop click, Escape, or after picking. */
export default function EmojiPickerDialog({ open, onClose, onPick }) {
  const { isDarkMode } = useContext(ThemeContext);
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Emoji picker"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={onClose}
      onKeyDown={closeOnEscape(onClose)}
    >
      <div
        className={`${PICKER_COLORS} shadow-xl rounded-2xl overflow-hidden border-[3px] border-primary/20 animate-appearance-in`}
        onClick={(event) => event.stopPropagation()}
      >
        <Suspense
          fallback={
            <div className="w-[340px] h-[400px] bg-surface flex items-center justify-center" role="status" aria-label="Loading emojis">
              <i className="fa-solid fa-spinner fa-spin text-primary-ink text-2xl" aria-hidden="true" />
            </div>
          }
        >
          <EmojiPicker
            theme={isDarkMode ? "dark" : "light"}
            width={340}
            height={400}
            onEmojiClick={(emojiData) => {
              onPick(emojiData.emoji);
              onClose();
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}

import { useEffect } from "react";
import { createPortal } from "react-dom";

/** Full-screen image viewer. Escape, the ✕ button or a click on the backdrop closes it. */
export default function ImageLightbox({ src, onClose }) {
  useEffect(() => {
    if (!src) return;
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        autoFocus
        aria-label="Close image preview"
        className="absolute top-6 right-6 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white border-0 cursor-pointer"
        onClick={onClose}
      >
        <i className="fa-solid fa-xmark text-xl" aria-hidden="true" />
      </button>
      <img
        src={src}
        alt="Full size post media"
        className="max-w-[95vw] max-h-[95vh] object-contain rounded-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      />
    </div>,
    document.body
  );
}

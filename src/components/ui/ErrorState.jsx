import Button from "./Button";

/** A failed load, with a way to try again (or go back, when retrying makes no sense). */
export default function ErrorState({ message, onRetry, onBack, icon = "fa-solid fa-circle-exclamation" }) {
  return (
    <div role="alert" className="bg-surface rounded-card border border-line shadow-sm py-14 px-6 flex flex-col items-center gap-4 text-center">
      <i className={`${icon} text-4xl text-red-400`} aria-hidden="true" />
      <p className="font-bold text-red-500 m-0">{message}</p>
      {onRetry && (
        <Button variant="secondary" icon="fa-solid fa-rotate-right" onClick={onRetry}>
          Try Again
        </Button>
      )}
      {onBack && (
        <Button variant="secondary" icon="fa-solid fa-arrow-left" onClick={onBack}>
          Go Back
        </Button>
      )}
    </div>
  );
}

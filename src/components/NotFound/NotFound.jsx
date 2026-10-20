import Button from "../ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center bg-page text-ink">
      <i className="fa-solid fa-compass text-5xl text-primary-ink" aria-hidden="true"></i>
      <h1 className="text-6xl font-extrabold">404</h1>
      <p className="text-ink-muted max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Button to="/" size="lg" icon="fa-solid fa-house" className="mt-2">
        Back to home
      </Button>
    </div>
  );
}

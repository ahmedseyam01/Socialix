import Button from "../ui/Button";

export default function ProfileSecurity() {
  return (
    <div className="bg-surface rounded-3xl p-8 border border-line shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-surface-muted text-primary-ink rounded-2xl flex items-center justify-center text-lg border border-transparent">
          <i className="fa-solid fa-shield-halved" aria-hidden="true" />
        </div>
        <h3 className="text-xl font-bold text-ink tracking-tight">Password & Security</h3>
      </div>

      <p className="text-sm text-ink-muted mb-6">
        Use a strong password with upper and lower case letters, a number and a symbol. You'll stay logged in after
        changing it.
      </p>

      <Button to="/change-password" size="lg" icon="fa-solid fa-key">
        Change Password
      </Button>
    </div>
  );
}

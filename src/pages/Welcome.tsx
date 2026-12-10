import { Link } from 'react-router-dom';

export function Welcome() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-grad-glow">
      <div className="mb-10">
        <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-grad-brand flex items-center justify-center shadow-glow">
          <span className="text-5xl">🦋</span>
        </div>
        <h1 className="text-5xl font-brand glow-text mb-3">VIBRIBE</h1>
        <p className="text-ink-secondary text-sm leading-relaxed max-w-xs mx-auto">
          More intimate. More rewarding. More YOU.
        </p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <Link to="/register" className="btn-primary block text-center">
          Create Account
        </Link>
        <Link to="/login" className="btn-ghost block text-center">
          Log In
        </Link>
      </div>

      <div className="mt-12 flex items-center gap-6 text-xs text-ink-tertiary">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Real Rewards</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
          <span>Secure & Simple</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-gold-500" />
          <span>Built for You</span>
        </div>
      </div>
    </div>
  );
}

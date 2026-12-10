import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Honeypot } from '../components/Honeypot';
import { toast } from '../components/Toast';
import { register } from '../lib/api';
import { getDeviceFingerprint } from '../lib/fingerprint';
import { useAuth } from '../store/auth';
import { validateEmail, validateUsername, validatePassword, validateDisplayName } from '../lib/validate';

export function Register() {
  const nav = useNavigate();
  const { setAuth } = useAuth();
  const [form, setForm] = useState({ email: '', username: '', displayName: '', password: '' });
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  function validateAll() {
    const e = {
      email: validateEmail(form.email),
      username: validateUsername(form.username),
      displayName: validateDisplayName(form.displayName),
      password: validatePassword(form.password),
    };
    setErrors(e);
    return !Object.values(e).some(Boolean);
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validateAll()) return;
    setLoading(true);
    try {
      const fp = await getDeviceFingerprint();
      const res = await register({ ...form, deviceFp: fp, honeypot });
      if (!res.success) {
        toast.error(res.message || 'Error occurred');
        return;
      }
      setAuth(res.data!.user, res.data!.token);
      toast.success('Account created! Welcome 🎉');
      nav('/verify');
    } catch {
      toast.error('Connection failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-6 py-10 relative overflow-hidden">
      <Honeypot value={honeypot} onChange={setHoneypot} />
      <div className="max-w-sm mx-auto">
        <div className="mb-8">
          <Link to="/" className="text-ink-tertiary text-sm">← Back</Link>
          <h1 className="text-3xl font-bold mt-3 mb-2">Welcome 👋</h1>
          <p className="text-ink-secondary text-sm">Join VIBRIBE</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} />
          <Input label="Display Name" placeholder="John" value={form.displayName} onChange={set('displayName')} error={errors.displayName} />
          <Input label="Username" placeholder="john_doe" value={form.username} onChange={set('username')} error={errors.username} />
          <Input label="Password" type="password" placeholder="Min 8 characters" value={form.password} onChange={set('password')} error={errors.password} />
          <Button type="submit" loading={loading}>Sign Up</Button>
        </form>
        <p className="text-center text-ink-tertiary text-sm mt-6">
          Already have an account? <Link to="/login" className="text-brand-400 font-semibold">Log in</Link>
        </p>
      </div>
    </div>
  );
}

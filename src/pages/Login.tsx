import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { toast } from '../components/Toast';
import { login } from '../lib/api';
import { useAuth } from '../store/auth';

export function Login() {
  const nav = useNavigate();
  const { setAuth } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setLoading(true);
    try {
      const res = await login(form);
      if (!res.success) {
        toast.error(res.message || 'Error');
        setLoading(false);
        return;
      }
      setAuth(res.data!.user, res.data!.token);
      toast.success('Welcome back 👋');
      nav('/');
    } catch {
      toast.error('Connection failed');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-6 py-10 bg-surface-base">
      <div className="max-w-sm mx-auto">
        <Link to="/" className="text-ink-tertiary text-sm">← Back</Link>
        <h1 className="text-3xl font-bold mt-3 mb-2">Welcome Back</h1>
        <p className="text-ink-secondary text-sm mb-8">Log into your account</p>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          <Button type="submit" disabled={loading}>{loading ? 'Loading...' : 'Log In'}</Button>
        </form>
        <p className="text-center text-ink-tertiary text-sm mt-6">
          Don't have an account? <Link to="/register" className="text-brand-400 font-semibold">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

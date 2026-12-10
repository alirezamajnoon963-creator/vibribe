import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { toast } from '../components/Toast';
import { verifyEmail } from '../lib/api';
import { useAuth } from '../store/auth';

export function VerifyEmail() {
  const nav = useNavigate();
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!user) nav('/login');
    if (user?.emailVerified) setDone(true);
  }, [user]);

  async function confirm() {
    if (!user?.verifyToken) return;
    setLoading(true);
    try {
      const res = await verifyEmail(user.verifyToken);
      if (!res.success) {
        toast.error(res.message || 'Error');
        return;
      }
      setUser(res.data!.user);
      setDone(true);
      toast.success('0.05 ACT Gift Received! ✨');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-grad-brand flex items-center justify-center mb-6 shadow-glow">
        <span className="text-4xl">{done ? '✅' : '📧'}</span>
      </div>
      {done ? (
        <>
          <h2 className="text-2xl font-bold mb-2">Email Verified!</h2>
          <p className="text-ink-secondary text-sm mb-8">0.05 ACT has been added to your balance.</p>
          <Button onClick={() => nav('/profile')}>Go to Profile</Button>
        </>
      ) : (
        <>
          <h2 className="text-2xl font-bold mb-2">Verify your email</h2>
          <p className="text-ink-secondary text-sm mb-8">Click the button below to verify. (Real email coming later).</p>
          <Button onClick={confirm} loading={loading}>Verify Email</Button>
        </>
      )}
    </div>
  );
}

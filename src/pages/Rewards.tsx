import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth';
import { getChallenges, claimReward, trackAction } from '../lib/api';
import { toast } from '../components/Toast';
import { Button } from '../components/Button';

export function Rewards() {
  const { user, setUser } = useAuth();
  const [challenges, setChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    if (!user) return;
    const res = await getChallenges(user.id);
    if (res.success) setChallenges(res.data);
  }

  useEffect(() => { loadData(); }, [user]);

  async function handleClaim(id: string) {
    if (!user) return;
    setLoading(true);
    const res = await claimReward(user.id, id);
    if (res.success) {
      setUser(res.data.user);
      toast.success('Reward claimed! ✨');
      loadData();
    } else {
      toast.error(res.message);
    }
    setLoading(false);
  }

  async function simulateAction(actionId: string) {
    if (!user) return;
    await trackAction(user.id, actionId, 1);
    loadData();
  }

  if (!user) return null;

  const daily = challenges.filter(c => c.period === 'daily');
  const weekly = challenges.filter(c => c.period === 'weekly');

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="card p-6 mb-6 text-center bg-grad-glow">
        <p className="text-sm text-ink-secondary mb-1">Your Balance</p>
        <h1 className="text-4xl font-bold text-emerald-400 mb-2">{user.actBalance.toFixed(2)} <span className="text-lg text-ink-primary">ACT</span></h1>
      </div>

      <h2 className="text-lg font-bold mb-3 text-brand-400"><span className="font-clash">Daily Challenges</span></h2>
      <div className="space-y-3 mb-8">
        {daily.map(c => (
          <div key={c.id} className="card p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-sm">{c.title}</p>
              <p className="text-xs text-ink-tertiary">{c.progress}/{c.target} • {c.reward} ACT</p>
            </div>
            {c.claimed ? (
              <span className="text-xs text-emerald-500 font-bold">Claimed ✓</span>
            ) : c.progress >= c.target ? (
              <Button onClick={() => handleClaim(c.id)} loading={loading} className="w-20 py-1.5 text-xs">Claim</Button>
            ) : (
              <button onClick={() => simulateAction(c.id)} className="text-xs bg-surface-raised px-3 py-1.5 rounded-lg text-ink-secondary hover:text-white">+1 Simulate</button>
            )}
          </div>
        ))}
      </div>

      <h2 className="text-lg font-bold mb-3 text-brand-400"><span className="font-clash">Weekly Challenges</span></h2>
      <div className="space-y-3">
        {weekly.map(c => (
          <div key={c.id} className="card p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-sm">{c.title}</p>
              <p className="text-xs text-ink-tertiary">{c.progress}/{c.target} • {c.reward} ACT</p>
            </div>
            {c.claimed ? (
              <span className="text-xs text-emerald-500 font-bold">Claimed ✓</span>
            ) : c.progress >= c.target ? (
              <Button onClick={() => handleClaim(c.id)} loading={loading} className="w-20 py-1.5 text-xs">Claim</Button>
            ) : (
              <button onClick={() => simulateAction(c.id)} className="text-xs bg-surface-raised px-3 py-1.5 rounded-lg text-ink-secondary hover:text-white">+1 Simulate</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

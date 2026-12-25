import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getNotifications } from '../lib/api';
import { useEffect, useState } from 'react';
import { toast } from './Toast';

export function TopBar() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const location = useLocation();

  const [, setTick] = useState(0);
  const [promoteStatus, setPromoteStatus] = useState<{ active: boolean; until: string | null; boost: number }>({ active: false, until: null, boost: 0 });

  useEffect(() => {
    if (user) {
      getNotifications(user.id).then(res => setUnread(res.unreadCount || 0)).catch(() => setUnread(0));
      fetch(`http://${window.location.hostname}:5000/api/act/promote-status/${user.id}`)
        .then(r => r.json())
        .then(d => { if (d.success) setPromoteStatus({ active: d.active, until: d.promote_until, boost: d.promote_boost }); })
        .catch(() => {});
    }
    const tickInterval = setInterval(() => setTick(t => t + 1), 1000);
    const interval = setInterval(() => {
      if (user) {
        getNotifications(user.id).then(res => setUnread(res.unreadCount || 0)).catch(() => setUnread(0));
        fetch(`http://${window.location.hostname}:5000/api/act/promote-status/${user.id}`)
          .then(r => r.json())
          .then(d => { if (d.success) setPromoteStatus({ active: d.active, until: d.promote_until, boost: d.promote_boost }); })
          .catch(() => {});
      }
    }, 10000);
    return () => { clearInterval(interval); clearInterval(tickInterval); };
  }, [user, location.pathname]);

  function timeLeft(until: string) {
    const diff = Math.max(0, new Date(until).getTime() - Date.now());
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${h}h ${m}m ${s}s`;
  }

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-surface-base/80 border-b border-white/5">
        <div className="flex items-center justify-between px-4 h-14">
          <Link to="/" className="text-xl font-brand glow-text">VIBRIBE</Link>
          <div className="flex items-center gap-3">
            {user && (
              <>
                <div className="flex items-center gap-1.5 bg-surface-raised rounded-full px-3 py-1.5 text-sm">
                  <span className="text-emerald-400 font-bold">{(user.actBalance || 0).toFixed(2)}</span>
                  <span className="text-ink-tertiary text-xs">ACT</span>
                </div>
                <Link to="/notifications" className="text-xl hover:text-brand-400 transition relative">
                  🔔
                  {unread > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full border-2 border-surface-base"></span>}
                </Link>
                <Link to="/settings" className="text-xl hover:text-brand-400 transition">⚙️</Link>
              </>
            )}
          </div>
        </div>
        {promoteStatus.active && promoteStatus.until && (
          <div className="bg-yellow-500/15 border-t border-yellow-500/30 px-4 py-1 text-[11px] text-yellow-300 flex items-center justify-center gap-2 cursor-pointer">
            🚀 Promoted • {timeLeft(promoteStatus.until)} left (+{promoteStatus.boost}% visibility)
          </div>
        )}
      </header>

    </>
  );
}

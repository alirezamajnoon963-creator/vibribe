import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getNotifications } from '../lib/api';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function TopBar() {
  const { user } = useAuth();
//  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const location = useLocation();

  useEffect(() => {
    if (user) {
      getNotifications(user.id).then(res => setUnread(res.unreadCount || 0)).catch(() => setUnread(0));
    }
    const interval = setInterval(() => {
      if (user) {
        getNotifications(user.id).then(res => setUnread(res.unreadCount || 0)).catch(() => setUnread(0));
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [user, location.pathname]);

  return (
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
              <Link to="/ai" className="text-xl hover:text-brand-400 transition" title="AI Agent">🦾</Link>
              <Link to="/notifications" className="text-xl hover:text-brand-400 transition relative">
                🔔
                {unread > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full border-2 border-surface-base"></span>}
              </Link>
              <Link to="/settings" className="text-xl hover:text-brand-400 transition">⚙️</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

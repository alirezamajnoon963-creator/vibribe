import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFont } from '../hooks/useFont';
import { useAuth } from '../store/auth';
import { getNotifications, markNotificationsRead, toggleMuteNotifications } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { toast } from '../components/Toast';

export function Notifications() {
  const { user, setUser } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [muted, setMuted] = useState(false);
  const nav = useNavigate();
  const fontClass = useFont();

  useEffect(() => {
    if (user) {
      getNotifications(user.id).then(res => {
        setNotifs(res.notifications || []);
        markNotificationsRead(user.id);
      }).catch(err => console.log(err));
      setMuted(user.notificationsMuted || false);
    }
  }, [user]);

  async function handleMute() {
    if (!user) return;
    const newMuted = !muted;
    await toggleMuteNotifications(user.id, newMuted);
    setMuted(newMuted);
    setUser({ ...user, notificationsMuted: newMuted });
    toast.success(newMuted ? 'Notifications muted 🔕' : 'Notifications unmuted 🔔');
  }

  if (!user) return null;

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-brand-400">Notifications</h1>
        <button onClick={handleMute} className={`p-2 rounded-lg border transition ${muted ? 'bg-[#8B0000]/20 border-[#8B0000]/30 text-[#8B0000]' : 'bg-surface-raised border-white/10 text-ink-secondary hover:text-white'}`}>
          {muted ? '🔕 Muted' : '🔔 Mute'}
        </button>
      </div>

      <div className="space-y-3">
        {notifs && notifs.length === 0 ? (
          <p className="text-center text-ink-tertiary mt-10">No notifications yet.</p>
        ) : (
          notifs.map(n => (
            <div
              key={n.id}
              onClick={() => { if (n.type === 'live') nav(`/live/${n.content.match(/live:(\d+)/)?.[1] || 1}`); }}
              className={`card p-4 flex items-center gap-3 ${!n.is_read ? 'border-[#8B0000]/50 bg-[#8B0000]/5' : ''} ${n.type === 'live' ? 'cursor-pointer hover:bg-surface-raised' : ''}`}
            >
              <Avatar src={n.sender_avatar} name={n.sender_name} size="sm" />
              <div className="flex-1">
                <p className={`text-sm text-ink-primary ${fontClass}`}>{n.content || 'New notification'}</p>
                <p className="text-[10px] text-ink-tertiary mt-1">
                  {n.created_at ? new Date(n.created_at).toLocaleString() : ''}
                </p>
              </div>
              <span className="text-xl">
                {n.type === 'message' ? '💬' : n.type === 'follow' ? '👤' : n.type === 'comment' ? '💭' : n.type === 'live' ? '🔴' : '❤️'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

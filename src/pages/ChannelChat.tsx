import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getChannel, getChannelMessages, sendChannelMessage, pinChannel, muteChannel, getChannelUserSettings } from '../lib/channelsApi';
import { Avatar } from '../components/Avatar';
import { toast } from '../components/Toast';

const REACTIONS = ['❤️', '👍', '🔥', '😂', '😮', '😢'];

export function ChannelChat() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const channelId = parseInt(id || '0');

  const [channel, setChannel] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isPinned, setIsPinned] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const canSend = role === 'owner' || role === 'admin';

  async function load() {
    if (!channelId || !user) return;
    const res = await getChannel(channelId, user.id);
    if (res.success) {
      setChannel(res.channel);
      setRole(res.role);
    }
    const msgs = await getChannelMessages(channelId);
    setMessages(msgs);
    if (user) {
      const settings = await getChannelUserSettings(channelId);
      if (settings.success) {
        setIsPinned(settings.settings.is_pinned);
        setIsMuted(settings.settings.is_muted);
      }
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [channelId, user]);

  useEffect(() => {
    if (!channelId) return;
    const t = setInterval(async () => {
      const msgs = await getChannelMessages(channelId);
      setMessages(msgs);
    }, 4000);
    return () => clearInterval(t);
  }, [channelId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await sendChannelMessage(channelId, text.trim());
    if (res.success) {
      setText('');
      const msgs = await getChannelMessages(channelId);
      setMessages(msgs);
    } else {
      toast.error(res.message || 'Failed to send');
    }
  }


  async function handlePin() {
    const res = await pinChannel(channelId, !isPinned);
    if (res.success) {
      setIsPinned(!isPinned);
      toast.success(!isPinned ? 'Channel pinned 📌' : 'Channel unpinned');
    }
  }

  async function handleMute() {
    const res = await muteChannel(channelId, !isMuted);
    if (res.success) {
      setIsMuted(!isMuted);
      toast.success(!isMuted ? 'Channel muted 🔇' : 'Channel unmuted 🔊');
    }
  }

  if (loading) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;
  if (!channel) return <div className="p-8 text-center text-ink-tertiary">Channel not found</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-surface-base">
      <div className="flex-shrink-0 backdrop-blur-xl bg-surface-base/80 border-b border-white/5 p-3 flex items-center gap-3 z-10">
        <button onClick={() => nav(`/channel/${channelId}`)} className="text-xl">←</button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold">
          {channel.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-sm truncate">{channel.name}</h3>
          <p className="text-xs text-ink-tertiary">{channel.subscriber_count} subscribers</p>
        </div>
        <button onClick={handlePin} className={`text-xl ${isPinned ? 'text-brand-400' : 'text-ink-tertiary'} hover:text-brand-400 transition`} title={isPinned ? 'Unpin' : 'Pin'}>
          📌
        </button>
        <button onClick={handleMute} className={`text-xl ${isMuted ? 'text-red-400' : 'text-ink-tertiary'} hover:text-red-400 transition`} title={isMuted ? 'Unmute' : 'Mute'}>
          {isMuted ? '🔇' : '🔊'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <p className="text-center text-ink-tertiary text-sm mt-10">No messages yet.</p>
        ) : (
          messages.map(m => {
            const isMine = m.user_id === user?.id;

            return (
              <div key={m.id} className={`flex gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
                <Avatar src={m.avatar_url} name={m.display_name || m.username} size="sm" />
                <div className={`max-w-[75%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  {!isMine && <p className="text-xs text-ink-tertiary mb-1">{m.display_name || m.username}</p>}
                  <div
                    className={`rounded-2xl px-3 py-2 text-sm relative cursor-pointer ${isMine ? 'bg-brand-500 text-black' : 'bg-surface-raised text-white'}`}
                  >
                    {m.content}
                                        
                  </div>
                  <p className="text-[10px] text-ink-tertiary mt-0.5">
                    {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>


      <div className="flex-shrink-0 p-3 border-t border-white/10 bg-surface-base">
        {canSend ? (
          <form onSubmit={handleSend} className="flex gap-2">
            <input value={text} onChange={e => setText(e.target.value)}
              placeholder="Message the channel..." className="input-base flex-1 text-sm" />
            <button type="submit" className="px-4 rounded-lg bg-brand-500 text-black font-bold text-sm">Send</button>
          </form>
        ) : (
          <div className="text-center text-ink-tertiary text-xs py-3">
            🔒 Only admins can send messages in this channel
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getGroupMessages, sendGroupMessage } from '../lib/api';
import { Avatar } from '../components/Avatar';

export function GroupChatRoom() {
  const { groupId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [groupName, setGroupName] = useState('Group Chat');
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadMessages() {
    if (!groupId) return;
    const msgs = await getGroupMessages(Number(groupId));
    setMessages(msgs);
  }

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
  }, [groupId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !user || !groupId) return;
    await sendGroupMessage(Number(groupId), user.id, text);
    setText('');
    loadMessages();
  }

  if (!user) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-surface-base">
      <div className="flex items-center gap-3 p-4 border-b border-white/5 bg-surface-card/80 backdrop-blur-xl sticky top-0 z-10">
        <button onClick={() => nav('/messages')} className="text-ink-secondary hover:text-white transition">←</button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold shadow-lg">G</div>
        <div>
          <h2 className="font-bold text-sm">{groupName}</h2>
          <p className="text-[10px] text-ink-tertiary">Group Chat</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => {
          const isMine = m.sender_id === user.id;
          return (
            <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
              {!isMine && (
                 <span className="text-[10px] text-ink-tertiary mb-1 ml-1">{m.display_name}</span>
              )}
              <div className="flex items-end gap-2 max-w-[80%]">
                {!isMine && (
                  <Avatar src={m.avatar_url} name={m.display_name} size="sm" />
                )}
                <div className={`p-3 rounded-2xl text-sm ${isMine ? 'bg-gradient-to-l from-brand-500 to-emerald-500 text-[#001A1B] rounded-br-sm shadow-glow' : 'bg-surface-raised border border-blue-500/30 text-white rounded-bl-sm'}`}>
                  {m.content}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-white/5 bg-surface-base sticky bottom-0">
        <form onSubmit={handleSend} className="flex gap-2">
          <input type="text" placeholder="Message group..." className="input-base py-3" value={text} onChange={e => setText(e.target.value)} />
          <button type="submit" disabled={!text.trim()} className="btn-primary w-20 py-3 text-sm shrink-0 disabled:opacity-50">Send</button>
        </form>
      </div>
    </div>
  );
}

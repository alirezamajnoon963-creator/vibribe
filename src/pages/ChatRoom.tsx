import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { getUserByUsername, getMessages, sendMessage, editMessage, deleteMessageHard } from '../lib/api';
import { Avatar } from '../components/Avatar';
import { useFont } from '../hooks/useFont';
import { isUserOnline } from '../lib/timeUtils';
import { socket } from '../lib/socket';
import { toast } from '../components/Toast';

export function ChatRoom() {
  const fontClass = useFont();


  const { username } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [partner, setPartner] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [editingMessage, setEditingMessage] = useState<any>(null);
  const [editText, setEditText] = useState('');
  const [replyTo, setReplyTo] = useState<any>(null);
  const [showAttach, setShowAttach] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [fullscreenStory, setFullscreenStory] = useState<any>(null);
  const mediaRecorderRef = useRef<any>(null);
  const audioChunksRef = useRef<any[]>([]);

  async function loadData() {
    if (!user || !username) return;
    const res = await getUserByUsername(username);
    if (res.success) {
      setPartner(res.data.user);
      const msgs = await getMessages(user.id, res.data.user.id);
      setMessages(msgs);
    }
  }

  useEffect(() => { loadData(); }, [user, username]);

  useEffect(() => {
    if (!user || !partner) return;
    socket.connect();
    socket.emit('user_online', user.id);

    socket.on('user_status', (data: { userId: number, status: string }) => {
      if (data.userId === partner.id) {
        setIsOnline(data.status === 'online');
      }
    });

    socket.on('receive_message', (newMsg: any) => {
      if (newMsg.senderId === partner.id || newMsg.receiverId === partner.id) {
        setMessages(prev => [...prev, { ...newMsg, sender_id: newMsg.senderId, receiver_id: newMsg.receiverId, created_at: Date.now() }]);
      }
    });

    return () => {
      socket.off('receive_message');
      socket.off('user_status');
      socket.disconnect();
    };
  }, [user, partner]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function handleSend(e: React.FormEvent | null, customData?: any) {
    if (e) e.preventDefault();
    if ((!text.trim() && !customData) || !user || !partner) return;

    const msgData = customData || { content: text, mediaType: 'text' };

    await sendMessage(user.id, partner.id, msgData.content, undefined, msgData.mediaType, msgData.mediaUrl, msgData.fileName);

    socket.emit('send_message', { senderId: user.id, receiverId: partner.id, content: msgData.content, mediaType: msgData.mediaType, mediaUrl: msgData.mediaUrl });

    setMessages(prev => [...prev, { id: Date.now(), sender_id: user.id, receiver_id: partner.id, content: msgData.content, media_type: msgData.mediaType, media_url: msgData.mediaUrl, file_name: msgData.fileName, created_at: Date.now() }]);
    setText('');
    setReplyTo(null);
    setShowAttach(false);
  }

  function sendLocation() {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const mapUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
      handleSend(null, { content: 'Shared Location 📍', mediaType: 'location', mediaUrl: mapUrl });
    });
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e: any) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          handleSend(null, { content: 'Voice Message 🎙️', mediaType: 'audio', mediaUrl: base64Audio });
        };
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      toast.error('Could not access microphone');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, type: 'file' | 'video') {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64File = reader.result as string;
      handleSend(null, { content: type === 'video' ? 'Video 🎥' : file.name, mediaType: type, mediaUrl: base64File, fileName: file.name });
    };
  }

  async function handleEditMessage(m: any) {
    setEditingMessage(m);
    setEditText(m.content);
  }

  async function handleSaveEdit() {
    if (!editingMessage) return;
    const res = await editMessage(editingMessage.id, editText);
    if (res.success) {
      setEditingMessage(null);
      setEditText('');
      loadData();
    }
  }

  async function handleDeleteMessage(id: number) {
    if (!confirm('Delete this message?')) return;
    const res = await deleteMessageHard(id);
    if (res.success) loadData();
  }

  if (!partner || !user) return <div className="p-8 text-center text-ink-tertiary">Loading...</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-surface-base"> 
      {/* هدر چت */}
      <div className="flex items-center gap-3 p-4 border-b border-white/5 bg-surface-card/80 backdrop-blur-xl shrink-0 z-10">
        <button onClick={() => nav('/messages')} className="text-ink-secondary hover:text-white transition">←</button>
        <div className="relative">
          <Avatar src={partner.avatarUrl} name={partner.displayName} size="md" tier={partner.tier} isOnline={isUserOnline(partner.lastSeen)} />
          {isOnline && (
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-surface-base rounded-full"></span>
          )}
        </div>
        <div>
          <h2 className="font-bold text-sm">{partner.displayName}</h2>
          <p className="text-[10px] text-ink-tertiary">{isOnline ? 'Online' : 'Offline'}</p>
        </div>
      </div>

      {/* بدنه پیام‌ها */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 mb-16">
        {messages.map((m) => {
          const isMine = m.sender_id === user.id;
          return (
            <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} group relative`}>
              <div className="absolute -top-3 right-0 opacity-0 group-hover:opacity-100 transition flex gap-1 z-10">
                <button onClick={() => setReplyTo(m)} className="text-xs bg-black/70 rounded px-1 py-0.5" title="Reply">↩️</button>
                {isMine && (
                  <>
                    <button onClick={() => handleEditMessage(m)} className="text-xs bg-black/70 rounded px-1 py-0.5" title="Edit">✏️</button>
                    <button onClick={() => handleDeleteMessage(m.id)} className="text-xs bg-black/70 rounded px-1 py-0.5" title="Delete">🗑</button>
                  </>
                )}
              </div>
              <div className={`${fontClass} max-w-[75%] p-3 rounded-2xl text-sm ${isMine ? 'bg-gradient-to-l from-brand-500 to-emerald-500 text-[#001A1B] rounded-br-sm shadow-glow' : 'bg-surface-raised border border-purple-500/30 text-white rounded-bl-sm'}`}>
                {m.reply_content && (
                  <div className="mb-2 pl-2 border-l-2 border-white/30 text-[10px] opacity-70">
                    <p className="font-bold">{m.reply_sender || 'Unknown'}</p>
                    <p className="truncate">{m.reply_content}</p>
                  </div>
                )}
                {m.media_type === 'story' ? (
                  <div className="bg-black/30 border border-white/10 rounded-xl overflow-hidden max-w-[250px]" onClick={() => setFullscreenStory(m)}>
                    <div className="bg-brand-500/20 px-3 py-1 text-[10px] text-brand-400 font-bold flex items-center gap-1">
                      📖 Story from {m.file_name || 'Someone'}
                    </div>
                    {m.media_url && m.media_url.startsWith('data:video') ? (
                      <div className="relative">
                        <video src={m.media_url} className="w-full max-h-48 object-cover" playsInline muted />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 24 24" className="w-6 h-6 ml-1">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    ) : m.media_url ? (
                      <img src={m.media_url} alt="story" className="w-full max-h-48 object-cover" />
                    ) : (
                      <div className="p-4 text-center text-sm">📝 Story</div>
                    )}
                    <div className={`p-2 text-xs text-white ${fontClass}`}>{m.content}</div>
                  </div>
                ) :
                 m.media_type === 'audio' ? <audio controls src={m.media_url} className="w-48" /> :
                 m.media_type === 'video' ? <video controls src={m.media_url} className="w-48 rounded-lg" /> :
                 m.media_type === 'file' ? <a href={m.media_url} download={m.file_name} className="underline text-blue-600">📁 {m.file_name}</a> :
                 m.media_type === 'location' ? <a href={m.media_url} target="_blank" className="underline text-blue-600">📍 View Location</a> :
                 m.content}
                 {m.edited_at && <span className="text-[9px] opacity-60 ml-1">(edited)</span>}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* فوتر (اینپوت) - چسبیده به پایین صفحه، بالای منوی موبایل */}
      <div className="p-4 border-t border-white/5 bg-surface-card fixed bottom-16 left-0 right-0 z-40 md:bottom-0 md:left-64">
        {showAttach && (
          <div className="flex gap-4 p-3 bg-surface-raised rounded-xl mb-3">
            <label className="cursor-pointer text-2xl"> 📁<input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'file')} /></label>
            <label className="cursor-pointer text-2xl"> 🎥<input type="file" accept="video/*" className="hidden" onChange={(e) => handleFileUpload(e, 'video')} /></label>
            <button className="text-2xl" onClick={sendLocation}>📍</button>
          </div>
        )}
        <form onSubmit={handleSend} className="flex gap-2 items-center">
          <button type="button" onClick={() => setShowAttach(!showAttach)} className="text-2xl text-ink-tertiary">+</button>
          {replyTo && (
                <div className="mb-2 pl-2 border-l-2 border-brand-500 text-xs">
                  <p className="text-brand-400 font-bold">Replying to {replyTo.sender_id === user.id ? 'yourself' : partner?.displayName}</p>
                  <p className="text-ink-tertiary truncate">{replyTo.content}</p>
                  <button onClick={() => setReplyTo(null)} className="text-red-400 text-[10px]">✕ Cancel</button>
                </div>
              )}
              <input type="text" placeholder="Type a message..." className="input-base py-3" value={text} onChange={e => setText(e.target.value)} />
          {isRecording ? (
             <button type="button" onClick={stopRecording} className="btn-primary w-20 py-3 text-sm !bg-danger">Stop</button>
          ) : (
             <button type="button" onMouseDown={startRecording} onTouchStart={startRecording} onMouseUp={stopRecording} onTouchEnd={stopRecording} className="btn-primary w-20 py-3 text-sm !bg-purple-600">Hold 🎙️</button>
          )}
          <button type="submit" disabled={!text.trim()} className="btn-primary w-20 py-3 text-sm shrink-0 disabled:opacity-50">Send</button>
        </form>
      </div>
      {/* Fullscreen Story Modal */}
      {fullscreenStory && (
        <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center" onClick={() => setFullscreenStory(null)}>
          <div className="relative w-full h-full max-w-lg mx-auto flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <button onClick={() => setFullscreenStory(null)} className="absolute top-4 right-4 z-10 text-white text-3xl bg-black/50 rounded-full w-10 h-10 flex items-center justify-center">✕</button>
            {fullscreenStory.media_url && fullscreenStory.media_url.startsWith('data:video') ? (
              <video src={fullscreenStory.media_url} controls autoPlay playsInline className="w-full h-full object-contain" />
            ) : fullscreenStory.media_url ? (
              <img src={fullscreenStory.media_url} alt="story" className="w-full h-full object-contain" />
            ) : (
              <div className="text-white text-6xl">📝</div>
            )}
            <div className="absolute bottom-8 left-4 right-4 text-white text-center bg-black/50 rounded-lg p-2">
              {fullscreenStory.content}
            </div>
          </div>
        </div>
      )}

      {/* Edit Message Modal */}
      {editingMessage && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4" onClick={() => setEditingMessage(null)}>
          <div className="bg-surface-card rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-white mb-4">Edit Message</h3>
            <input
              value={editText}
              onChange={e => setEditText(e.target.value)}
              className="input-base w-full mb-4"
              autoFocus
            />
            <div className="flex gap-2">
              <button onClick={() => setEditingMessage(null)} className="flex-1 py-2 bg-gray-700 text-white rounded-lg">Cancel</button>
              <button onClick={handleSaveEdit} className="flex-1 py-2 bg-brand-500 text-black font-bold rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { socket } from '../lib/socket';

function getAuthHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  try {
    const { token } = JSON.parse(raw);
    return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
  } catch { return { 'Content-Type': 'application/json' }; }
}


const API_URL = `http://${window.location.hostname}:5000/api`;

export function LiveView() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const streamId = parseInt(id || '0');

  const [stream, setStream] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [ended, setEnded] = useState(false);
  const [connected, setConnected] = useState(false);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaSourceRef = useRef<MediaSource | null>(null);
  const sourceBufferRef = useRef<SourceBuffer | null>(null);
  const queueRef = useRef<Uint8Array[]>([]);

  // 1. لود استریم + join
  useEffect(() => {
    if (!streamId) return;

    fetch(`${API_URL}/live/${streamId}`)
      .then(r => r.json())
      .then(d => { if (d.success) setStream(d.stream); })
      .catch(console.error);

    socket.connect();
    socket.emit('live_join', { streamId, userId: user?.id || 0 });

    socket.on('live_viewer_count', ({ count }: any) => setViewerCount(count));
    socket.on('live_message', (msg: any) => setMessages(prev => [...prev, msg]));
    socket.on('live_ended', () => setEnded(true));
    socket.on('live_like_update', ({ count }: any) => setLikes(count));
    socket.on('live_chunk', ({ chunk }: any) => {
      // chunk = base64
      try {
        const binary = atob(chunk);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        queueRef.current.push(bytes);
        processQueue();
      } catch (e) {
        console.error('chunk decode error:', e);
      }
    });

    return () => {
      socket.emit('live_leave', { streamId });
      socket.off('live_viewer_count');
      socket.off('live_message');
      socket.off('live_ended');
      socket.off('live_chunk');
      socket.disconnect();
    };
  }, [streamId]);

  // 2. راه‌اندازی MSE
  useEffect(() => {
    if (!videoRef.current) return;
    if (typeof MediaSource === 'undefined') {
      console.warn('MSE not supported!');
      return;
    }

    const ms = new MediaSource();
    mediaSourceRef.current = ms;
    videoRef.current.src = URL.createObjectURL(ms);

    ms.addEventListener('sourceopen', () => {
      if (!ms.sourceBuffers.length) {
        try {
          const sb = ms.addSourceBuffer('video/webm; codecs="vp8, opus"');
          sourceBufferRef.current = sb;
          sb.addEventListener('updateend', processQueue);
          processQueue();
          setConnected(true);
        } catch (e) {
          console.error('addSourceBuffer error:', e);
        }
      }
    });

    return () => {
      if (mediaSourceRef.current) {
        try { URL.revokeObjectURL(videoRef.current?.src || ''); } catch {}
      }
    };
  }, []);

  // 3. پردازش صف chunkها
  function processQueue() {
    const sb = sourceBufferRef.current;
    if (!sb || sb.updating || queueRef.current.length === 0) return;
    const chunk = queueRef.current.shift();
    if (!chunk) return;
    try {
      sb.appendBuffer(chunk as unknown as BufferSource);
    } catch (e) {
      console.error('appendBuffer error:', e);
    }
  }

  async function handleLike() {
    try {
      const res = await fetch(`${API_URL}/live/${streamId}/like`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        setLiked(data.liked);
        setLikes(data.count);
        socket.emit('live_like', { streamId, userId: user?.id, liked: data.liked });
      }
    } catch (e) {}
  }

  // 4. ارسال چت
  function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !user) return;
    socket.emit('live_message', {
      streamId,
      userId: user.id,
      content: text.trim(),
      username: user.username,
      displayName: user.displayName
    });
    setText('');
  }

  if (ended) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
        <p className="text-2xl font-bold mb-4">Stream Ended</p>
        <button onClick={() => nav('/explore')} className="px-6 py-2 bg-brand-500 text-black rounded-lg font-bold">
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Video */}
      <div className="relative flex-1">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        {!connected && (
          <div className="absolute inset-0 flex items-center justify-center text-white bg-black">
            <p>Connecting to stream...</p>
          </div>
        )}
        <button onClick={() => nav(-1)} className="absolute top-4 left-4 bg-black/70 rounded-full w-10 h-10 text-white text-xl">←</button>
        <div className="absolute top-4 right-4 bg-black/70 rounded-full px-3 py-1">
          <span className="text-white text-sm">👁 {viewerCount}</span>
        </div>
        {stream && (
          <div className="absolute bottom-4 left-4 bg-black/70 rounded-lg px-3 py-1">
            <p className="text-white text-sm font-bold">{stream.title}</p>
            <p className="text-white/70 text-xs">{stream.display_name}</p>
          </div>
        )}
        <button
          onClick={handleLike}
          className="absolute bottom-4 right-4 bg-black/70 rounded-full w-12 h-12 flex flex-col items-center justify-center"
        >
          <span className="text-2xl">{liked ? '❤️' : '🤍'}</span>
          <span className="text-white text-[10px]">{likes}</span>
        </button>
      </div>

      {/* Chat */}
      <div className="bg-black/80 max-h-40 overflow-y-auto p-2 space-y-1">
        {messages.map((m, i) => (
          <p key={i} className="text-white text-xs">
            <span className="font-bold">{m.display_name}:</span> {m.content}
          </p>
        ))}
      </div>
      <form onSubmit={sendMessage} className="flex gap-2 p-2 bg-black">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Say something..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
        />
        <button type="submit" className="px-4 bg-brand-500 text-black rounded-lg font-bold text-sm">Send</button>
      </form>
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { socket } from '../lib/socket';
import { toast } from '../components/Toast';

const API_URL = `http://${window.location.hostname}:5000/api`;

function getAuthHeaders(): Record<string, string> {
  const raw = localStorage.getItem('vb_auth');
  if (!raw) return { 'Content-Type': 'application/json' };
  const { token } = JSON.parse(raw);
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token || ''}` };
}

export function LiveHost() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [likes, setLikes] = useState(0);
  const [streamId, setStreamId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    async function initCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: true
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraReady(true);
      } catch (err) {
        console.error('Camera error:', err);
        toast.error('Camera access denied!');
      }
    }
    initCamera();
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, [facingMode]);

  async function startLive() {
    if (!title.trim()) return toast.error('Title required');
    if (!cameraReady) return toast.error('Camera not ready');

    try {
      const res = await fetch(`${API_URL}/live/start`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: title.trim(), category: 'Other' })
      });
      const data = await res.json();
      if (!data.success) return toast.error('Failed to start live');

      const id = data.stream.id;
      setStreamId(id);

      socket.connect();
      socket.emit('live_start', { streamId: id, hostId: user.id });

      startRecording(id);

      socket.on('live_viewer_count', ({ count }: any) => setViewerCount(count));
      socket.on('live_message', (msg: any) => setMessages(prev => [...prev, msg]));
      socket.on('live_like_update', ({ count }: any) => setLikes(count));

      setIsLive(true);
      toast.success('Live started! 🎥');
    } catch (err) {
      console.error(err);
      toast.error('Network error');
    }
  }

  function startRecording(id: number) {
    if (!streamRef.current) return;

    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : 'video/webm',
      videoBitsPerSecond: 800000
    });

    mediaRecorder.ondataavailable = async (event) => {
      if (event.data.size > 0) {
        const buffer = await event.data.arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
        socket.emit('live_chunk', { streamId: id, chunk: base64 });
      }
    };

    mediaRecorder.start(2000);
    mediaRecorderRef.current = mediaRecorder;
  }

  async function endLive() {
    if (!streamId) return;
    mediaRecorderRef.current?.stop();
    socket.emit('live_end', { streamId });
    socket.disconnect();
    streamRef.current?.getTracks().forEach(t => t.stop());

    await fetch(`${API_URL}/live/${streamId}/end`, {
      method: 'POST',
      headers: getAuthHeaders()
    });

    setIsLive(false);
    toast.info('Live ended');
    nav('/explore');
  }

  function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !streamId) return;
    socket.emit('live_message', {
      streamId,
      userId: user.id,
      content: text.trim(),
      username: user.username,
      displayName: user.displayName
    });
    setText('');
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="relative flex-1">
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
        {!cameraReady && (
          <div className="absolute inset-0 flex items-center justify-center text-white bg-black">
            <p>Initializing camera...</p>
          </div>
        )}
        {isLive && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 rounded-full px-3 py-1">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
            <span className="text-white text-sm font-bold">LIVE</span>
          </div>
        )}
        {isLive && (
          <div className="absolute top-4 right-4 bg-black/70 rounded-full px-3 py-1 flex items-center gap-3">
            <span className="text-white text-sm">👁 {viewerCount}</span>
            <span className="text-red-400 text-sm">❤️ {likes}</span>
          </div>
        )}
        <button
          onClick={() => setFacingMode(facingMode === 'user' ? 'environment' : 'user')}
          className="absolute bottom-4 right-4 bg-black/70 rounded-full w-12 h-12 text-white text-xl"
        >
          🔄
        </button>
      </div>

      {!isLive ? (
        <div className="p-4 bg-black space-y-3">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Stream title..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
          />
          <button
            onClick={startLive}
            disabled={!cameraReady}
            className="w-full py-3 bg-red-600 text-white font-bold rounded-xl disabled:opacity-50"
          >
            🔴 Go Live
          </button>
        </div>
      ) : (
        <>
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
          <button
            onClick={endLive}
            className="w-full py-3 bg-gray-700 text-white font-bold rounded-xl"
          >
            ⏹ End Live
          </button>
        </>
      )}
    </div>
  );
}

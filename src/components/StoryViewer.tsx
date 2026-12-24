
import { Avatar } from './Avatar';

export function StoryViewer({ story, user, onClose }: { story: any, user: any, onClose: () => void }) {
  if (!story) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full h-full max-w-lg mx-auto flex items-center justify-center z-10">
        {/* Media */}
        {story.mediaUrl ? (
          <video 
            src={story.mediaUrl} 
            className="w-full h-full object-contain" 
            autoPlay 
            loop 
            playsInline 
            onClick={e => e.stopPropagation()} 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-surface-raised text-6xl">📝</div>
        )}
        
        {/* Header */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-[10000]">
          <div className="flex items-center gap-2 bg-black/50 rounded-full px-3 py-1.5">
            <Avatar src={user?.avatarUrl} name={user?.displayName} size="sm" />
            <span className="text-white text-sm font-bold">{user?.displayName}</span>
          </div>
          <button onClick={onClose} className="text-white text-3xl bg-black/50 rounded-full w-10 h-10 flex items-center justify-center z-[10000]">✕</button>
        </div>

        {/* Caption */}
        {story.content && (
          <div className="absolute bottom-24 left-4 right-4 text-white text-center bg-black/50 rounded-lg p-2 z-[10000]">
            {story.content}
          </div>
        )}

        {/* Action Buttons */}
        <div className="absolute bottom-6 left-0 right-0 z-[10000] px-6 flex items-center justify-center gap-8">
          <button onClick={(e) => { e.stopPropagation(); alert('Liked! ❤️'); }} className="text-3xl bg-red-500/80 hover:bg-red-500 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition">
            ❤️
          </button>
          <button onClick={(e) => { e.stopPropagation(); alert('Comments coming soon! 💬'); }} className="text-3xl bg-blue-500/80 hover:bg-blue-500 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition">
            💬
          </button>
          <button onClick={(e) => { e.stopPropagation(); alert('Share coming soon! 📤'); }} className="text-3xl bg-green-500/80 hover:bg-green-500 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition">
            📤
          </button>
        </div>
      </div>
    </div>
  );
}


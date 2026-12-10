import { useRef, useState } from 'react';
import { useAuth } from '../store/auth';
import { createStory } from '../lib/api';
import { toast } from '../components/Toast';
import { Avatar } from './Avatar';

export function StoryBar({ stories, onStoryClick, onUploaded }: { stories: any[], onStoryClick: (s: any) => void, onUploaded: () => void }) {
  const { user } = useAuth();
  const storyFileRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    toast.info('Uploading story...');
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const res = await createStory(user, 'Video Story 🎥', reader.result as string);
      if (res.success) { toast.success('Story uploaded!'); onUploaded(); }
      else toast.error('Upload failed!');
    };
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 border-b border-white/5 items-start custom-scrollbar">
      <div className="flex flex-col items-center gap-1 shrink-0 cursor-pointer" onClick={() => storyFileRef.current?.click()}>
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-brand-500 flex items-center justify-center text-2xl text-brand-500 bg-surface-raised shrink-0">+</div>
        <span className="text-[10px] text-ink-secondary text-center">Add Story</span>
        <input type="file" accept="video/*" className="hidden" ref={storyFileRef} onChange={handleUpload} />
      </div>
      {stories.map((s: any) => (
        <div key={s.id} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer" onClick={() => onStoryClick(s)}>
          <div className="w-16 h-16 rounded-full border-2 border-brand-500 p-0.5">
            <div className="w-full h-full rounded-full overflow-hidden"><Avatar src={s.avatar_url} name={s.display_name} size="full" /></div>
          </div>
          <span className="text-[10px] text-ink-secondary text-center w-16 truncate">{s.display_name}</span>
        </div>
      ))}
    </div>
  );
}

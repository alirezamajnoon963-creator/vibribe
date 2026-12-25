
import { useState } from 'react';

export function Avatar({ src, name, size = 'md', tier, isOnline }: { src?: string | null, name?: string | null, size?: 'sm' | 'md' | 'lg' | 'xl' | 'full', tier?: string, isOnline?: boolean }) {
  const [imgError, setImgError] = useState(false);
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-4xl border-4 border-surface-base shadow-glow',
    full: 'w-full h-full text-2xl'
  };

  // تعیین رنگ حاشیه
  let ringColor = '';
  if (tier === 'gold' || tier === 'premium' || tier === 'PRO') {
    ringColor = 'ring-yellow-400';
  } else if (tier === 'silver') {
    ringColor = 'ring-gray-300';
  }

  return (
    <div className={`relative inline-block ${ringColor ? `ring-2 ${ringColor} ring-offset-2 ring-offset-surface-base rounded-full` : ''}`}>
      {src && !imgError ? (
        <img
          src={src}
          alt={name || 'User'}
          onError={() => setImgError(true)}
          className={`rounded-full object-cover ${sizeClasses[size]}`}
        />
      ) : (
        <div className={`rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white shrink-0 ${sizeClasses[size]}`}>
          {(name || 'U').charAt(0).toUpperCase()}
        </div>
      )}
      {isOnline && (
        <span className={`absolute bottom-0 right-0 block rounded-full bg-green-500 ring-2 ring-surface-base ${size === 'xl' ? 'h-6 w-6' : 'h-3 w-3'}`}></span>
      )}
    </div>
  );
}


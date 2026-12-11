export function Avatar({ src, name, size = 'md' }: { src?: string | null, name?: string | null, size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-4xl border-4 border-surface-base shadow-glow'
  };

  if (src) {
    return (
      <img 
        src={src} 
        alt={name || 'User'} 
        className={`rounded-full object-cover ${sizeClasses[size]}`} 
      />
    );
  }

  return (
    <div className={`rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white shrink-0 ${sizeClasses[size]}`}>
      {(name || 'U').charAt(0).toUpperCase()}
    </div>
  );
}

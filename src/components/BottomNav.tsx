import { NavLink, useLocation } from 'react-router-dom';

const items = [
  { to: '/', icon: '🏠', label: 'Home', color: 'text-brand-400' },
  { to: '/messages', icon: '💬', label: 'Messages', color: 'text-purple-400' },
  { to: '/rewards', icon: '🎁', label: 'Rewards', color: 'text-orange-400' },
  { to: '/store', icon: '🛍️', label: 'Store', color: 'text-pink-400' },
  { to: '/profile', icon: '👤', label: 'Profile', color: 'text-emerald-400' },
];

export function BottomNav() {
  const location = useLocation();
  const path = location.pathname || '/';
  console.log('BOTTOMNAV PATH =', path, 'hash =', window.location.hash);
  return (
    <>
      <style>{`
        .vb-nav-active {
          background: rgba(59, 130, 246, 0.35) !important;
          -webkit-backdrop-filter: blur(16px) !important;
          backdrop-filter: blur(16px) !important;
          border: 1px solid rgba(96, 165, 250, 0.65) !important;
          box-shadow: 0 0 24px rgba(59, 130, 246, 0.65), inset 0 1px 0 rgba(255,255,255,0.18) !important;
        }
      `}</style>
      <div style={{position:'fixed', bottom:'70px', left:'0', right:'0', zIndex:99999, color:'yellow', fontSize:'12px', textAlign:'center'}}>PATH: {path} | HASH: {window.location.hash}</div>
      <div style={{position:'fixed', bottom:'70px', left:'0', right:'0', zIndex:99999, color:'yellow', fontSize:'12px', textAlign:'center', background:'black'}}>DEBUG_PATH: {path} | HASH: {window.location.hash}</div>
      <nav className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl bg-surface-base/90 border-t border-white/5 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around h-16">
          {items.map(i => {
            const active = i.to === '/'
              ? (path === '/' || path === '')
              : path.startsWith(i.to);
            return (
              <NavLink
                key={i.to}
                to={i.to}
                className={`flex flex-col items-center gap-0.5 text-[10px] transition-all duration-300 px-3 py-1.5 rounded-xl ${
                  active ? `vb-nav-active ${i.color}` : 'text-ink-tertiary hover:text-white'
                }`}
              >
                <span className="text-xl">{i.icon}</span>
                <span className="font-medium">{i.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}

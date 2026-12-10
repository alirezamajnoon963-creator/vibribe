import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', icon: '🏠', label: 'Home', color: 'text-brand-400' },
  { to: '/messages', icon: '💬', label: 'Messages', color: 'text-purple-400' },
  { to: '/rewards', icon: '🎁', label: 'Rewards', color: 'text-orange-400' },
  { to: '/store', icon: '🛍️', label: 'Store', color: 'text-pink-400' },
  { to: '/profile', icon: '👤', label: 'Profile', color: 'text-emerald-400' },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl bg-surface-base/90 border-t border-white/5 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16">
        {items.map(i => (
          <NavLink
            key={i.to}
            to={i.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[10px] transition ${
                isActive ? i.color : 'text-ink-tertiary hover:text-white'
              }`
            }
          >
            <span className="text-xl">{i.icon}</span>
            <span className="font-medium">{i.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { TopBar } from './TopBar';

export function Layout() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Outlet />;

  // چک میکنه که آیا توی صفحه چت هستیم یا نه
  const isChatPage = location.pathname.startsWith('/chat/') || location.pathname.startsWith('/group/') || location.pathname.endsWith('/chat');

  const isActive = (path: string) => location.pathname === path ? 'text-brand-400 vb-nav-active' : 'text-ink-secondary';

  return (
    <>
    <style>{`
      .vb-nav-active {
        background: transparent !important;
        filter: drop-shadow(0 0 12px rgba(59, 130, 246, 0.75)) drop-shadow(0 0 24px rgba(59, 130, 246, 0.45)) !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
    `}</style>
    <div className={`min-h-screen bg-surface-base md:pb-0 md:pl-64 ${isChatPage ? 'pb-0' : 'pb-16'}`}>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-surface-card border-r border-white/5 flex-col p-4 z-50">
        <h1 className="text-2xl font-clash tracking-widest text-brand-500 mb-8 px-4">VIBRIBE</h1>
        <div className="flex flex-col gap-2">
          <Link to="/" className={`flex items-center gap-3 p-3 rounded-xl transition hover:bg-white/5 ${isActive('/')}`}><span className="text-xl">🏠</span> Home</Link>
          <Link to="/explore" className={`flex items-center gap-3 p-3 rounded-xl transition hover:bg-white/5 ${isActive('/explore')}`}><span className="text-xl">🔍</span> Explore</Link>
          <Link to="/messages" className={`flex items-center gap-3 p-3 rounded-xl transition hover:bg-white/5 ${isActive('/messages')}`}><span className="text-xl">💬</span> Messages</Link>
          <Link to="/rewards" className={`flex items-center gap-3 p-3 rounded-xl transition hover:bg-white/5 ${isActive('/rewards')}`}><span className="text-xl">🎁</span> Rewards</Link>
          <Link to="/store" className={`flex items-center gap-3 p-3 rounded-xl transition hover:bg-white/5 ${isActive('/store')}`}><span className="text-xl">🛍️</span> Store</Link>
          <Link to="/profile" className={`flex items-center gap-3 p-3 rounded-xl transition hover:bg-white/5 ${isActive('/profile')}`}><span className="text-xl">👤</span> Profile</Link>
        </div>
      </div>

      {/* Main Content */}
      <div className={`min-h-screen ${isChatPage ? 'h-screen overflow-hidden' : ''}`}>
        <TopBar />
        <Outlet />
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-card border-t border-white/5 flex justify-around items-center p-2 z-50">
        <Link to="/" className={`flex flex-col items-center gap-1 p-2 ${isActive('/')}`}><span className="text-xl">🏠</span><span className="text-[10px]">Home</span></Link>
        <Link to="/messages" className={`flex flex-col items-center gap-1 p-2 ${isActive('/messages')}`}><span className="text-xl">💬</span><span className="text-[10px]">Messages</span></Link>
        <Link to="/rewards" className={`flex flex-col items-center gap-1 p-2 ${isActive('/rewards')}`}><span className="text-xl">🎁</span><span className="text-[10px]">Rewards</span></Link>
        <Link to="/store" className={`flex flex-col items-center gap-1 p-2 ${isActive('/store')}`}><span className="text-xl">🛍️</span><span className="text-[10px]">Store</span></Link>
        <Link to="/profile" className={`flex flex-col items-center gap-1 p-2 ${isActive('/profile')}`}><span className="text-xl">👤</span><span className="text-[10px]">Profile</span></Link>
      </div>
    </div>
    </>
  );
}

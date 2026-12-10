import { useAuth } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import { toast } from '../components/Toast';
import { useEffect, useState } from 'react';

export function Settings() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  function handleLogout() {
    logout();
    toast.info('Logged out');
    nav('/login');
  }

  return (
    <div className="px-6 py-8 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-brand-400">Settings</h1>
      <div className="space-y-4">
        
        <div className="card p-4 flex items-center justify-between">
          <div>
            <p className="font-bold text-ink-primary">Account</p>
            <p className="text-sm text-ink-secondary">@{user?.username}</p>
          </div>
          <span className="text-2xl">👤</span>
        </div>

        <button onClick={toggleTheme} className="w-full card p-4 flex items-center justify-between hover:bg-surface-raised transition cursor-pointer">
          <div>
            <p className="font-bold text-ink-primary">Appearance</p>
            <p className="text-sm text-ink-secondary">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
          </div>
          <span className="text-2xl">{theme === 'dark' ? '🌙' : '☀️'}</span>
        </button>

        <button onClick={handleLogout} className="w-full card p-4 flex items-center justify-between text-danger border border-danger/20 hover:bg-danger/10 transition cursor-pointer">
          <p className="font-bold">Log Out</p>
          <span className="text-xl">🚪</span>
        </button>
        
      </div>
    </div>
  );
}

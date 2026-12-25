import { useAuth } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import { toast } from '../components/Toast';
import { useEffect, useState } from 'react';
import { getPackRewards, usePackReward } from '../lib/api';
import { updateFont } from '../lib/api';
import { getAvailableFonts } from '../lib/fontsList';

export function Settings() {
  const { user: currentUser, logout, setFont, setUser } = useAuth();
  const nav = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [selectedFont, setSelectedFont] = useState(currentUser?.font || 'default');
  const [showFontPicker, setShowFontPicker] = useState(false);
  const [packRewards, setPackRewards] = useState<any[]>([]);
  const [showRewards, setShowRewards] = useState(false);
  const availableFonts = getAvailableFonts(currentUser?.tier || 'bronze');

  useEffect(() => {
    if (currentUser) {
      getPackRewards().then(r => setPackRewards(r || []));
    }
  }, [currentUser]);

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

  async function handleFontChange(font: string) {
    setSelectedFont(font);
    
    // اعمال مستقیم فونت روی body
    document.body.classList.forEach(c => {
      if (c.startsWith('font-')) document.body.classList.remove(c);
    });
    if (font !== 'default') {
      document.body.classList.add(`font-${font}`);
    }
    
    if (currentUser) {
      const res = await updateFont(currentUser.id, font);
      if (res.success) {
        setFont(font);
        toast.success(`Font set to ${font === 'default' ? 'Default' : font}`);
      }
    }
    setShowFontPicker(false);
  }

  async function handleUseReward(id: number) {
    const res = await usePackReward(id);
    if (res.success) {
      toast.success('Reward used! 🎉');
      const updated = await getPackRewards();
      setPackRewards(updated || []);
      // Refresh user data (tier/act may have changed) without full page reload
      try {
        const token = JSON.parse(localStorage.getItem('vb_auth') || '{}').token || '';
        const uRes = await fetch(`http://${window.location.hostname}:5000/api/users/${currentUser?.username}`, {
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
        });
        const uData = await uRes.json();
        if (uData.success && uData.user) {
          // update auth store
          setUser({
            ...currentUser,
            actBalance: Number(uData.user.act_balance) || currentUser.actBalance,
            tier: uData.user.tier || currentUser.tier,
          });
        }
      } catch {}
    } else {
      toast.error(res.message || 'Failed');
    }
  }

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
            <p className="text-sm text-ink-secondary">@{currentUser?.username}</p>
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

        {/* Font Section */}
        {availableFonts.length > 0 && (
          <button onClick={() => setShowFontPicker(true)} className="w-full card p-4 flex items-center justify-between hover:bg-surface-raised transition cursor-pointer">
            <div className="text-left">
              <p className="font-bold text-ink-primary">Font</p>
              <p className="text-sm text-ink-secondary">
                {selectedFont === 'default' ? 'Default' : selectedFont}
              </p>
            </div>
            <span className="text-2xl">🔤</span>
          </button>
        )}

        {/* Pack Rewards Section */}
        {packRewards.length > 0 && (
          <button onClick={() => setShowRewards(true)} className="w-full card p-4 flex items-center justify-between hover:bg-surface-raised transition cursor-pointer">
            <div className="text-left">
              <p className="font-bold text-ink-primary">Pack Rewards</p>
              <p className="text-sm text-ink-secondary">{packRewards.length} reward(s) available</p>
            </div>
            <span className="text-2xl">🎁</span>
          </button>
        )}

        <button onClick={handleLogout} className="w-full card p-4 flex items-center justify-between text-danger border border-danger/20 hover:bg-danger/10 transition cursor-pointer">
          <p className="font-bold">Log Out</p>
          <span className="text-xl">🚪</span>
        </button>
        
      </div>
      {/* Font Picker Modal */}
      {showFontPicker && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4" onClick={() => setShowFontPicker(false)}>
          <div className="bg-surface-card w-full max-w-sm max-h-[80vh] rounded-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h3 className="font-bold">Select Font</h3>
              <button onClick={() => setShowFontPicker(false)} className="text-ink-tertiary text-xl">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              <button 
                onClick={() => handleFontChange('default')} 
                className={`w-full p-4 mb-2 rounded-xl border transition ${selectedFont === 'default' ? 'bg-brand-500/20 border-brand-500' : 'bg-surface-raised border-white/10 hover:bg-white/5'}`}
              >
                <p className="text-lg font-bold">Default</p>
                <p className="text-xs text-ink-tertiary mt-1">Use system font</p>
              </button>
              {availableFonts.map(font => (
                <button 
                  key={font}
                  onClick={() => handleFontChange(font)}
                  className={`w-full p-4 mb-2 rounded-xl border transition ${selectedFont === font ? 'bg-brand-500/20 border-brand-500' : 'bg-surface-raised border-white/10 hover:bg-white/5'}`}
                >
                  <p className={`text-lg font-${font}`}>{font}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pack Rewards Modal */}
      {showRewards && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4" onClick={() => setShowRewards(false)}>
          <div className="bg-surface-card w-full max-w-sm max-h-[80vh] rounded-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h3 className="font-bold">Pack Rewards</h3>
              <button onClick={() => setShowRewards(false)} className="text-ink-tertiary text-xl">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {packRewards.map(r => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-surface-raised rounded-lg">
                  <div className="text-xs">
                    <span className="font-bold capitalize">{r.reward_type}</span>
                    <span className="text-ink-tertiary ml-1">{r.reward_value}</span>
                  </div>
                  <button
                    onClick={() => handleUseReward(r.id)}
                    className="px-3 py-1 rounded-lg bg-brand-500 text-black font-bold text-xs"
                  >
                    Use
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

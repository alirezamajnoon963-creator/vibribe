import { useEffect, useState } from 'react';

const API = `http://${window.location.hostname}:5000/api`;

export function EventBanner() {
  const [banner, setBanner] = useState<{ type: 'today' | 'after' | null; text: string }>({ type: null, text: '' });

  useEffect(() => {
    async function check() {
      try {
        const [activeRes, allRes] = await Promise.all([
          fetch(`${API}/events/active/now`).then(r => r.json()),
          fetch(`${API}/events`).then(r => r.json()),
        ]);

        // ۱) رویداد فعال امروز
        if (activeRes.success && activeRes.event) {
          const ev = activeRes.event;
          setBanner({
            type: 'today',
            text: `✨ امروز رویداد داریم: ${ev.title}!`,
          });
          return;
        }

        // ۲) رویدادی که در ۲ روز اخیر تموم شده و after_message داره
        if (allRes.success && allRes.events) {
          const now = Date.now();
          const recentEnded = allRes.events
            .filter((ev: any) =>
              new Date(ev.end_at).getTime() < now &&
              (now - new Date(ev.end_at).getTime()) < 2 * 24 * 3600 * 1000 &&
              ev.after_message
            )
            .sort((a: any, b: any) => new Date(b.end_at).getTime() - new Date(a.end_at).getTime())[0];

          if (recentEnded) {
            setBanner({ type: 'after', text: recentEnded.after_message });
            return;
          }
        }

        setBanner({ type: null, text: '' });
      } catch {}
    }
    check();
    const iv = setInterval(check, 60000);
    return () => clearInterval(iv);
  }, []);

  if (!banner.type) return null;

  if (banner.type === 'today') {
    return (
      <div
        className="text-center text-white text-xs font-bold py-2 px-3"
        style={{
          background: 'linear-gradient(90deg, #10b981, #ef4444, #ffffff33, #8b5cf6, #ec4899)',
          backgroundSize: '200% 200%',
          animation: 'gradientShift 6s ease infinite',
        }}
      >
        <style>{`@keyframes gradientShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }`}</style>
        {banner.text}
      </div>
    );
  }

  // after
  return (
    <div className="text-center text-gray-300 text-xs font-medium py-2 px-3 bg-gray-800/70">
      {banner.text}
    </div>
  );
}

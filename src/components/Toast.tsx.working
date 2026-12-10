import { useState, useEffect } from 'react';

export const toast = {
  success: (m: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'success', message: m } })),
  error: (m: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'error', message: m } })),
  info: (m: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'info', message: m } })),
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<any[]>([]);

  useEffect(() => {
    const handleToast = (e: any) => {
      const id = Date.now();
      setToasts(prev => [...prev, { ...e.detail, id }]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 3500); // کمی بیشتر برای خوانایی
    };
    window.addEventListener('toast', handleToast);
    return () => window.removeEventListener('toast', handleToast);
  }, []);

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[99999] flex flex-col gap-3 w-full max-w-sm items-center pointer-events-none px-4">
      {toasts.map(t => (
        <div key={t.id} className={`px-5 py-3 rounded-2xl text-white font-medium shadow-2xl text-center w-full animate-slide-down backdrop-blur-md border ${
          t.type === 'success' 
            ? 'bg-[#059669]/90 border-[#34D399] shadow-[0_4px_20px_rgba(5,150,105,0.4)]' // سبز یشمی
            : t.type === 'error' 
            ? 'bg-[#DC2626]/90 border-[#F87171] shadow-[0_4px_20px_rgba(220,38,38,0.4)]' // قرمز خاص
            : 'bg-[#1E3A8A]/90 border-[#60A5FA] shadow-[0_4px_20px_rgba(30,58,138,0.4)]' // آبی تیره/دریایی
        }`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}

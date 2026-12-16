import { create } from 'zustand';
export const useAuth = create<any>((set) => ({
  user: null,
  token: null,
  setAuth: (user: any, token: string) => {
    localStorage.setItem('vb_auth', JSON.stringify({ user, token }));
    set({ user, token });
  },
  setFont: (font: string) => {
    set((state: any) => ({ user: { ...state.user, font } }));
    try {
      const stored = JSON.parse(localStorage.getItem('vb_auth') || '{}');
      const updated = { ...stored, user: { ...stored.user, font } };
      localStorage.setItem('vb_auth', JSON.stringify(updated));
    } catch {}
  },
  setUser: (user: any) => {
    const stored = JSON.parse(localStorage.getItem('vb_auth') || '{}');
    localStorage.setItem('vb_auth', JSON.stringify({ ...stored, user }));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('vb_auth');
    set({ user: null, token: null });
  },
  hydrate: () => {
    try {
      const raw = localStorage.getItem('vb_auth');
      if (raw) set(JSON.parse(raw));
    } catch {}
  },
}));

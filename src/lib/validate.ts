export function normalizeEmail(email: string): string {
  let e = email.trim().toLowerCase();
  const [local, domain] = e.split('@');
  if (!local || !domain) return e;
  if (['gmail.com', 'googlemail.com'].includes(domain)) {
    return `${local.split('+')[0].replace(/\./g, '')}@gmail.com`;
  }
  if (['outlook.com', 'hotmail.com', 'live.com'].includes(domain)) {
    return `${local.split('+')[0]}@${domain}`;
  }
  return e;
}
export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email';
  return null;
}
export function validateUsername(u: string): string | null {
  if (!u.trim()) return 'Username is required';
  if (u.length < 3) return 'Minimum 3 characters';
  if (!/^[a-z0-9_]+$/i.test(u)) return 'Only letters, numbers, and _';
  return null;
}
export function validatePassword(p: string): string | null {
  if (!p) return 'Password is required';
  if (p.length < 8) return 'Minimum 8 characters';
  return null;
}
export function validateDisplayName(n: string): string | null {
  if (!n.trim()) return 'Display name is required';
  if (n.length < 2) return 'Minimum 2 characters';
  return null;
}

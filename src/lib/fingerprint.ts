export async function getDeviceFingerprint(): Promise<string> {
  const cached = localStorage.getItem('_vbfp');
  if (cached) return cached;
  const parts: string[] = [];
  parts.push(navigator.userAgent);
  parts.push(navigator.language);
  parts.push(String(screen.width) + 'x' + String(screen.height));
  parts.push(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const raw = parts.join('|');
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  const hash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  localStorage.setItem('_vbfp', hash);
  return hash;
}

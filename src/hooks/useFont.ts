
import { useAuth } from '../store/auth';

export function useFont() {
  const user = useAuth((state: any) => state.user);
  const font = user?.font || 'default';
  if (font === 'default') return '';
  return `font-${font}`;
}

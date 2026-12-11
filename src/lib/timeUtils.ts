
export function formatLastSeen(lastSeen: string | null): string {
  if (!lastSeen) return 'Offline';
  
  const now = new Date().getTime();
  const seen = new Date(lastSeen).getTime();
  const diffMs = now - seen;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // کمتر از ۲ دقیقه = آنلاین
  if (diffMins < 2) return 'Online';

  // کمتر از ۱ ساعت
  if (diffMins < 60) return `Last seen ${diffMins} min ago`;
  
  // امروز (کمتر از ۲۴ ساعت)
  if (diffHours < 24) return `Last seen ${diffHours}h ago`;

  // دیروز
  if (diffDays === 1) return 'Last seen yesterday';

  // ۱ هفته
  if (diffDays < 7) return `Last seen ${diffDays} days ago`;

  // ۲ هفته
  if (diffDays < 14) return 'Last seen 1 week ago';

  // ۳ هفته
  if (diffDays < 21) return 'Last seen 2 weeks ago';

  // ۱ ماه
  if (diffDays < 30) return 'Last seen 3 weeks ago';

  // ماه‌ها
  if (diffDays < 60) return 'Last seen 1 month ago';
  if (diffDays < 90) return 'Last seen 2 months ago';
  if (diffDays < 180) return 'Last seen 3 months ago';

  // ۱ سال
  if (diffDays < 365) return 'Last seen 6 months ago';
  
  const diffYears = Math.floor(diffDays / 365);
  if (diffYears === 1) return 'Last seen 1 year ago';
  return `Last seen ${diffYears} years ago`;
}

export function isUserOnline(lastSeen: string | null): boolean {
  if (!lastSeen) return false;
  const diffMins = (new Date().getTime() - new Date(lastSeen).getTime()) / (1000 * 60);
  return diffMins < 2;
}

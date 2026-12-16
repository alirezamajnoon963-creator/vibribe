
// لیست فونت‌های مجاز برای هر تیر
// Premium: همه‌ی فونت‌های قرمز (شامل طلایی+قرمز)
// Silver: فقط فونت‌های قرمز بدون طلایی

export const PREMIUM_FONTS = [
  'Tangerine', 'Great', 'JULIUS', 'Alex', 'Pacifico', 'Forum', 'Gloock',
  'BigShoulder', 'LUCKIEST', 'ABORE', 'Grands', 'NixieOne', 'VAST',
  'Finger', 'PirataOne', 'Montser', 'Manrop', 'Libre', 'IMPACT'
];

export const SILVER_FONTS = [
  'DynaPuff', 'Rokkitt', 'Courier', 'Calistoga', 'Dosis', 'Wellfleet',
  'Barriecito', 'Freehand', 'IBM-PLEX', 'Squada', 'Josefin'
];

export function getAvailableFonts(tier: string): string[] {
  if (tier === 'gold' || tier === 'premium' || tier === 'PRO') {
    return [...PREMIUM_FONTS, ...SILVER_FONTS];
  }
  if (tier === 'silver') {
    return SILVER_FONTS;
  }
  return []; // bronze: هیچ فونتی
}

export function applyFontToElement(el: HTMLElement | null, font: string | null) {
  if (!el) return;
  // حذف کلاس‌های فونت قبلی
  el.className = el.className.replace(/\bfont-[A-Za-z0-9_-]+\b/g, '').trim();
  if (font && font !== 'default') {
    el.classList.add(`font-${font}`);
  }
}

/**
 * Formatting utilities for display strings.
 */

/** Format meters as "0.3 km" or "350 m" */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

/** Format a MAD price e.g. "24,50 MAD" */
export function formatPrice(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} MAD`;
}

/** Format an ISO timestamp as a relative time label in the given locale */
export function formatRelativeTime(isoString: string, locale: string = 'fr'): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (locale === 'ar') {
    if (diffMin < 1) return 'الآن';
    if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
    if (diffHr < 24) return `منذ ${diffHr} ساعة`;
    return `منذ ${diffDay} يوم`;
  }
  if (locale === 'en') {
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${diffDay}d ago`;
  }
  // French default
  if (diffMin < 1) return "à l'instant";
  if (diffMin < 60) return `il y a ${diffMin} min`;
  if (diffHr < 24) return `il y a ${diffHr} h`;
  return `il y a ${diffDay} j`;
}

/**
 * Format a phone number for display.
 * Moroccan numbers: +212 6XX-XXX-XXX or 0X-XX-XX-XX-XX
 */
export function formatMoroccanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  // Remove leading 212 country code and format as 0X XX XX XX XX
  const local = digits.startsWith('212') ? '0' + digits.slice(3) : digits;
  if (local.length === 10) {
    return `${local.slice(0, 2)} ${local.slice(2, 4)} ${local.slice(4, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
  }
  return raw;
}

/**
 * Format opening-hours day number as a short weekday label.
 * 0 = Sunday, 1 = Monday, ...
 */
export function formatWeekday(day: number, locale: string = 'fr'): string {
  const labelsFr = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const labelsAr = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const labelsEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (locale === 'ar') return labelsAr[day] ?? '';
  if (locale === 'en') return labelsEn[day] ?? '';
  return labelsFr[day] ?? '';
}

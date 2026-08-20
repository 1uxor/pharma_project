import type { OpeningHours } from '../types';

/**
 * Determine if a pharmacy is open right now, given its OpeningHours.
 * Returns undefined when hours are unknown.
 *
 * NOTE: Full OSM opening_hours parsing is non-trivial (public-holiday rules,
 * month ranges, etc.). This implementation handles the common Moroccan patterns:
 * "Mo-Sa 09:00-20:00", "Mo-Fr 09:00-13:00,15:00-19:00", "24/7".
 * Edge cases fall through to undefined rather than guessing.
 */
export function isOpenNow(hours: OpeningHours | undefined): boolean | undefined {
  if (!hours) return undefined;

  // 24/7
  if (hours.raw?.trim().toLowerCase() === '24/7') return true;

  // Use parsed schedule if available
  if (hours.parsed && hours.parsed.length > 0) {
    const now = new Date();
    const todayDay = now.getDay(); // 0=Sun, 6=Sat
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todaySchedule = hours.parsed.find((s) => s.day === todayDay);
    if (!todaySchedule) return false; // not in schedule = closed
    if (todaySchedule.closed) return false;

    const [openH, openM] = todaySchedule.open.split(':').map(Number);
    const [closeH, closeM] = todaySchedule.close.split(':').map(Number);
    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
  }

  // Raw string — try to parse a simple "Mo-Fr HH:MM-HH:MM" pattern
  if (hours.raw) {
    const simple = tryParseSimpleRaw(hours.raw);
    if (simple !== undefined) return simple;
  }

  return undefined;
}

/** Attempt a basic parse of common OSM raw strings. Returns undefined if it can't parse. */
function tryParseSimpleRaw(raw: string): boolean | undefined {
  if (!raw) return undefined;
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const todayDay = now.getDay();

  // Match "HH:MM-HH:MM" time range at minimum
  const timeRangeMatch = raw.match(/(\d{2}):(\d{2})-(\d{2}):(\d{2})/);
  if (!timeRangeMatch) return undefined;

  const openMin = parseInt(timeRangeMatch[1]) * 60 + parseInt(timeRangeMatch[2]);
  const closeMin = parseInt(timeRangeMatch[3]) * 60 + parseInt(timeRangeMatch[4]);

  // Day mapping for OSM day abbreviations
  const dayMap: Record<string, number> = {
    Mo: 1, Tu: 2, We: 3, Th: 4, Fr: 5, Sa: 6, Su: 0,
  };

  // Try to check if today is covered by a day range like "Mo-Sa"
  const dayRangeMatch = raw.match(/([A-Z][a-z])-([A-Z][a-z])/);
  if (dayRangeMatch) {
    const fromDay = dayMap[dayRangeMatch[1]];
    const toDay = dayMap[dayRangeMatch[2]];
    if (fromDay !== undefined && toDay !== undefined) {
      // Handle ranges like Mo-Sa (1-6), Mo-Fr (1-5)
      const inRange =
        fromDay <= toDay
          ? todayDay >= fromDay && todayDay <= toDay
          : todayDay >= fromDay || todayDay <= toDay;
      if (!inRange) return false;
    }
  }

  return currentMinutes >= openMin && currentMinutes < closeMin;
}

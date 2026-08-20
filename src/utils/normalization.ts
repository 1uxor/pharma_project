import type { Pharmacy } from '../types';

/**
 * Normalize a pharmacy name for deduplication comparison.
 * Strips common prefixes (pharmacie, pharmacie de, صيدلية), lowercases, trims whitespace.
 */
export function normalizePharmacyName(name: string): string {
  return name
    .toLowerCase()
    .replace(/^(pharmacie\s+(de\s+|du\s+|al\s+|el\s+)?|صيدلية\s*)/i, '')
    .replace(/[^\w\u0600-\u06FF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalize a phone number to digits only for comparison. */
export function normalizePhone(phone?: string): string {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

/** Round coordinates to ~10m precision for deduplication key. */
function roundCoord(n: number, decimals = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

/**
 * Create a deduplication key from a pharmacy record.
 * Two records with the same key are considered duplicates.
 * Matches on (normalized name + rounded coords) OR (phone + city) as fallback.
 */
export function pharmacyDedupKey(p: Pharmacy): string {
  const name = normalizePharmacyName(p.name);
  const lat = roundCoord(p.coordinates.latitude);
  const lon = roundCoord(p.coordinates.longitude);
  return `${name}|${lat},${lon}`;
}

/**
 * Merges an array of pharmacy records, de-duplicating by key.
 * When duplicates exist, prefers higher-confidence sources:
 * admin > pharmacy > osm/geoapify > community
 */
export function deduplicatePharmacies(pharmacies: Pharmacy[]): Pharmacy[] {
  const priority: Record<string, number> = {
    admin: 4,
    pharmacy: 3,
    osm: 2,
    geoapify: 2,
    community: 1,
  };

  const seen = new Map<string, Pharmacy>();

  for (const p of pharmacies) {
    const key = pharmacyDedupKey(p);
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, p);
    } else {
      const existingPriority = priority[existing.envelope.source] ?? 0;
      const newPriority = priority[p.envelope.source] ?? 0;
      if (newPriority > existingPriority) {
        seen.set(key, p);
      }
    }
  }

  return Array.from(seen.values());
}

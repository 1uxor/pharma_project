import type { DutySchedule } from '../../types';
import { CacheService, CacheTTL } from '../../services/CacheService';

/**
 * Community duty source — wraps the GitHub community APIs for pharmacies de garde.
 *
 * CRITICAL (spec §2.3): Community-sourced data must always set confidence: 'community'
 * and must NEVER display the "DE GARDE ✓ verified" badge in the UI.
 * The UI must show "Rapporté par [source], mis à jour [time]" only.
 *
 * NOTE: Before production use, contact the maintainer of API_Pharmacies_Garde_Maroc
 * to get explicit permission. Do not silently scrape (spec §2.3, §4, original §14).
 * This implementation uses a configurable source URL.
 */
export class CommunityDutySource {
  private baseUrl: string;
  private sourceName: string;

  constructor(
    baseUrl: string = 'https://api.hirassa.ma/pharmacies/garde',
    sourceName: string = 'Source communautaire'
  ) {
    this.baseUrl = baseUrl;
    this.sourceName = sourceName;
  }

  async fetchDutyPharmacies(
    city: string,
    date: string  // YYYY-MM-DD
  ): Promise<DutySchedule[]> {
    const cacheKey = `duty/community/${city}/${date}`;
    const cached = await CacheService.get<DutySchedule[]>(cacheKey);
    if (cached) return cached;

    try {
      const url = `${this.baseUrl}?city=${encodeURIComponent(city)}&date=${date}`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'PharmaNear/1.0 (pharmanear.app)',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(10_000),
      });

      if (!res.ok) return [];
      const json = await res.json();

      const schedules = this.parseResponse(json, city, date);
      await CacheService.set(cacheKey, schedules, CacheTTL.dutySchedule);
      return schedules;
    } catch {
      return [];
    }
  }

  private parseResponse(
    json: unknown,
    city: string,
    date: string
  ): DutySchedule[] {
    if (!Array.isArray(json)) return [];

    return json.map((item: Record<string, unknown>, idx: number): DutySchedule => ({
      id: `community-${city}-${date}-${idx}`,
      pharmacyId: String(item.id ?? item.pharmacy_id ?? `community-${idx}`),
      pharmacyName: String(item.name ?? item.pharmacy_name ?? 'Pharmacie'),
      city,
      date,
      startTime: String(item.start ?? item.heure_debut ?? '20:00'),
      endTime: String(item.end ?? item.heure_fin ?? '08:00'),
      type: 'night',
      envelope: {
        source: 'community',
        sourceName: this.sourceName,
        sourceUrl: this.baseUrl,
        fetchedAt: new Date().toISOString(),
        confidence: 'community',  // NEVER 'verified' for community sources
      },
    }));
  }
}

import { OverpassProvider } from './OverpassProvider';
import { GeoapifyProvider } from './GeoapifyProvider';
import type { IPharmacyProvider, PharmacyQueryOptions } from './PharmacyProvider';
import type { Pharmacy } from '../../types';
import { deduplicatePharmacies } from '../../utils/normalization';
import { sortByDistance } from '../../utils/haversine';

export type { IPharmacyProvider, PharmacyQueryOptions };
export { OverpassProvider, GeoapifyProvider };

/**
 * PharmacyProviderChain: runs primary (Overpass), and if it returns zero results,
 * falls back to secondary (Geoapify). Results from both are merged and deduplicated.
 *
 * Design rationale (spec §2.6): Overpass is the primary source; Geoapify is
 * used for enrichment/fallback, not as a parallel equal source, to avoid burning
 * through the 3,000 credit/day free quota on every query.
 */
export class PharmacyProviderChain {
  private primary: OverpassProvider;
  private secondary: GeoapifyProvider | null;

  constructor(geoapifyApiKey?: string) {
    this.primary = new OverpassProvider();
    this.secondary = geoapifyApiKey ? new GeoapifyProvider(geoapifyApiKey) : null;
  }

  async fetchPharmacies(options: PharmacyQueryOptions): Promise<{
    pharmacies: Pharmacy[];
    primaryFailed: boolean;
  }> {
    let primaryFailed = false;
    let results: Pharmacy[] = [];

    try {
      results = await this.primary.fetchPharmacies(options);
    } catch {
      primaryFailed = true;
    }

    // Only call secondary if primary returned nothing or failed
    if ((results.length === 0 || primaryFailed) && this.secondary) {
      try {
        const secondary = await this.secondary.fetchPharmacies(options);
        results = deduplicatePharmacies([...results, ...secondary]);
      } catch {
        // Both failed — return whatever we have
      }
    }

    return {
      pharmacies: sortByDistance(results),
      primaryFailed,
    };
  }

  async searchByName(query: string, city?: string): Promise<Pharmacy[]> {
    const primary = await this.primary.searchByName(query, city);
    if (primary.length > 0) {
      return sortByDistance(primary);
    }
    if (this.secondary) {
      const secondary = await this.secondary.searchByName(query, city);
      return sortByDistance(secondary);
    }
    return [];
  }
}

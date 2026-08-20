import type { Pharmacy, BoundingBox, Coordinates } from '../../types';
import type { IPharmacyProvider, PharmacyQueryOptions } from './PharmacyProvider';
import { CacheService, CacheTTL } from '../../services/CacheService';
import { haversineDistance } from '../../utils/haversine';
import { isOpenNow } from '../../utils/openingHours';

/**
 * GeoapifyProvider — fallback/enrichment pharmacy data source.
 * Free tier: 3,000 credits/day, max 5 req/s, attribution required (spec §2.2).
 * Used when Overpass is down or returns no results.
 */
export class GeoapifyProvider implements IPharmacyProvider {
  readonly name = 'Geoapify';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async fetchPharmacies(options: PharmacyQueryOptions): Promise<Pharmacy[]> {
    if (!this.apiKey) return [];
    const { bbox, userLocation } = options;
    const center = {
      latitude: (bbox.south + bbox.north) / 2,
      longitude: (bbox.west + bbox.east) / 2,
    };

    const cacheKey = `geoapify/bbox/${bbox.south.toFixed(3)},${bbox.west.toFixed(3)},${bbox.north.toFixed(3)},${bbox.east.toFixed(3)}`;
    const cached = await CacheService.get<Pharmacy[]>(cacheKey);
    if (cached) {
      return this.attachDistances(cached, userLocation);
    }

    try {
      const url =
        `https://api.geoapify.com/v2/places?` +
        `categories=healthcare.pharmacy&` +
        `filter=rect:${bbox.west},${bbox.south},${bbox.east},${bbox.north}&` +
        `bias=proximity:${center.longitude},${center.latitude}&` +
        `limit=50&` +
        `apiKey=${this.apiKey}`;

      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) return [];
      const json = await res.json();
      const features = json?.features ?? [];
      const pharmacies: Pharmacy[] = features.map((f: Record<string, unknown>) => {
        const props = f.properties as Record<string, unknown>;
        const geom = f.geometry as { coordinates: [number, number] };
        const coordinates: Coordinates = {
          latitude: geom.coordinates[1],
          longitude: geom.coordinates[0],
        };
        return {
          id: `geoapify-${props.place_id}`,
          name: (props.name as string) ?? 'Pharmacie',
          address: (props.formatted as string) ?? '',
          city:
            (props.city as string) ??
            (props.county as string) ??
            '',
          neighborhood: (props.suburb as string) ?? undefined,
          coordinates,
          phone: (props.contact_phone as string) ?? undefined,
          website: (props.website as string) ?? undefined,
          distanceMeters: userLocation
            ? haversineDistance(userLocation, coordinates)
            : undefined,
          isOpenNow: undefined,  // Geoapify doesn't reliably provide live hours
          envelope: {
            source: 'geoapify' as const,
            sourceName: 'Geoapify',
            sourceUrl: 'https://www.geoapify.com',
            fetchedAt: new Date().toISOString(),
            confidence: 'community' as const,
          },
        } satisfies Pharmacy;
      });

      await CacheService.set(
        cacheKey,
        pharmacies.map(({ distanceMeters: _, ...p }) => p),
        CacheTTL.nearbyPharmacies
      );

      return pharmacies;
    } catch {
      return [];
    }
  }

  async searchByName(query: string, city?: string): Promise<Pharmacy[]> {
    if (!this.apiKey) return [];
    try {
      const cityFilter = city ? `&filter=countrycode:ma` : `&filter=countrycode:ma`;
      const url =
        `https://api.geoapify.com/v1/geocode/search?` +
        `text=${encodeURIComponent(query + ' pharmacie ' + (city ?? 'Maroc'))}&` +
        `type=amenity&` +
        `categories=healthcare.pharmacy` +
        cityFilter +
        `&limit=20&apiKey=${this.apiKey}`;

      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) return [];
      const json = await res.json();
      return (json?.features ?? []).map((f: Record<string, unknown>) => {
        const props = f.properties as Record<string, unknown>;
        const geom = f.geometry as { coordinates: [number, number] };
        const coordinates: Coordinates = {
          latitude: geom.coordinates[1],
          longitude: geom.coordinates[0],
        };
        return {
          id: `geoapify-${props.place_id}`,
          name: (props.name as string) ?? 'Pharmacie',
          address: (props.formatted as string) ?? '',
          city: (props.city as string) ?? '',
          coordinates,
          envelope: {
            source: 'geoapify' as const,
            sourceName: 'Geoapify',
            fetchedAt: new Date().toISOString(),
            confidence: 'community' as const,
          },
        } satisfies Pharmacy;
      });
    } catch {
      return [];
    }
  }

  private attachDistances(pharmacies: Pharmacy[], userLocation?: Coordinates): Pharmacy[] {
    if (!userLocation) return pharmacies;
    return pharmacies.map((p) => ({
      ...p,
      distanceMeters: haversineDistance(userLocation, p.coordinates),
      isOpenNow: isOpenNow(p.openingHours),
    }));
  }
}

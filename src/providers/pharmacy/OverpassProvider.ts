import type { Pharmacy, BoundingBox, Coordinates, OpeningHours } from '../../types';
import type { IPharmacyProvider, PharmacyQueryOptions } from './PharmacyProvider';
import { CacheService, CacheTTL } from '../../services/CacheService';
import { haversineDistance } from '../../utils/haversine';
import { isOpenNow } from '../../utils/openingHours';

/** Public Overpass instance + mirror fallback (spec §2.1). */
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

function bboxToOverpassString(bbox: BoundingBox): string {
  return `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`;
}

function buildOverpassQuery(bbox: BoundingBox): string {
  const bboxStr = bboxToOverpassString(bbox);
  return `[out:json][timeout:25];
(
  node["amenity"="pharmacy"](${bboxStr});
  way["amenity"="pharmacy"](${bboxStr});
  relation["amenity"="pharmacy"](${bboxStr});
);
out center body;`;
}

/** Parse an OSM element into a Pharmacy record. */
function parseOsmElement(el: Record<string, unknown>, userLocation?: Coordinates): Pharmacy | null {
  const tags = (el.tags as Record<string, string>) ?? {};
  const lat =
    typeof el.lat === 'number'
      ? el.lat
      : (el.center as { lat: number } | undefined)?.lat;
  const lon =
    typeof el.lon === 'number'
      ? el.lon
      : (el.center as { lon: number } | undefined)?.lon;

  if (!lat || !lon) return null;

  const name =
    tags['name:fr'] ??
    tags['name'] ??
    tags['name:ar'] ??
    'Pharmacie sans nom';

  const address = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:neighbourhood'],
  ]
    .filter(Boolean)
    .join(' ')
    .trim() || tags['addr:full'] || '';

  const openingHours: OpeningHours | undefined = tags['opening_hours']
    ? { raw: tags['opening_hours'] }
    : undefined;

  const coordinates = { latitude: lat, longitude: lon };
  const distanceMeters = userLocation
    ? haversineDistance(userLocation, coordinates)
    : undefined;

  const pharmacy: Pharmacy = {
    id: `osm-${el.type}-${el.id}`,
    name,
    nameAr: tags['name:ar'],
    nameFr: tags['name:fr'],
    address,
    city:
      tags['addr:city'] ??
      tags['addr:town'] ??
      tags['is_in:city'] ??
      '',
    neighborhood: tags['addr:neighbourhood'] ?? tags['addr:suburb'],
    coordinates,
    phone: tags['phone'] ?? tags['contact:phone'] ?? tags['contact:mobile'],
    website: tags['website'] ?? tags['contact:website'],
    openingHours,
    isOpenNow: openingHours ? isOpenNow(openingHours) : undefined,
    distanceMeters,
    envelope: {
      source: 'osm',
      sourceName: 'OpenStreetMap',
      sourceUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
      fetchedAt: new Date().toISOString(),
      confidence: 'community',
    },
  };

  return pharmacy;
}

/**
 * OverpassProvider — primary pharmacy data source.
 * See spec §2.1: ODbL license, attribution required, informal rate limits.
 */
export class OverpassProvider implements IPharmacyProvider {
  readonly name = 'OpenStreetMap (Overpass)';

  async fetchPharmacies(options: PharmacyQueryOptions): Promise<Pharmacy[]> {
    const { bbox, userLocation } = options;
    const cacheKey = `overpass/${bbox.south.toFixed(3)},${bbox.west.toFixed(3)},${bbox.north.toFixed(3)},${bbox.east.toFixed(3)}`;

    const cached = await CacheService.get<Pharmacy[]>(cacheKey);
    if (cached) {
      return this.attachDistances(cached, userLocation);
    }

    const query = buildOverpassQuery(bbox);
    const data = await this.runQuery(query);
    if (!data) return [];

    const elements = (data.elements as Record<string, unknown>[]) ?? [];
    const pharmacies = elements
      .map((el) => parseOsmElement(el, userLocation))
      .filter((p): p is Pharmacy => p !== null);

    // Cache without distances (distances depend on user location which changes)
    const toCache = pharmacies.map(({ distanceMeters: _, ...p }) => p) as Pharmacy[];
    await CacheService.set(cacheKey, toCache, CacheTTL.nearbyPharmacies);

    return pharmacies;
  }

  async searchByName(query: string, city?: string): Promise<Pharmacy[]> {
    const cityFilter = city ? `["addr:city"~"${city}",i]` : '';
    const nameFilter = `["name"~"${query}",i]`;
    const areaFilter = city
      ? `area["name"~"${city}",i]["boundary"="administrative"]->.searchArea;`
      : '';

    const overpassQuery = city
      ? `[out:json][timeout:25];
${areaFilter}
(
  node["amenity"="pharmacy"]${nameFilter}(area.searchArea);
  way["amenity"="pharmacy"]${nameFilter}(area.searchArea);
);
out center body;`
      : `[out:json][timeout:25];
(
  node["amenity"="pharmacy"]${nameFilter};
  way["amenity"="pharmacy"]${nameFilter};
);
out center body;`;

    const data = await this.runQuery(overpassQuery);
    if (!data) return [];
    const elements = (data.elements as Record<string, unknown>[]) ?? [];
    return elements
      .map((el) => parseOsmElement(el))
      .filter((p): p is Pharmacy => p !== null);
  }

  private attachDistances(pharmacies: Pharmacy[], userLocation?: Coordinates): Pharmacy[] {
    if (!userLocation) return pharmacies;
    return pharmacies.map((p) => ({
      ...p,
      distanceMeters: haversineDistance(userLocation, p.coordinates),
      isOpenNow: isOpenNow(p.openingHours),
    }));
  }

  private async runQuery(
    query: string
  ): Promise<Record<string, unknown> | null> {
    for (const endpoint of OVERPASS_ENDPOINTS) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(query)}`,
          signal: AbortSignal.timeout(30_000),
        });
        if (res.ok) {
          return await res.json();
        }
        // Try next endpoint on non-OK status
      } catch {
        // Network error or timeout — try next endpoint
      }
    }
    return null;
  }
}

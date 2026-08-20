import { CacheService, CacheTTL } from './CacheService';
import type { Coordinates } from '../types';

/** Nominatim strict usage policy: max 1 req/s. We enforce this with a simple timestamp guard. */
let lastNominatimCall = 0;
const NOMINATIM_MIN_INTERVAL = 1_100; // ms — slightly over 1s to be safe

async function nominatimThrottle(): Promise<void> {
  const now = Date.now();
  const wait = NOMINATIM_MIN_INTERVAL - (now - lastNominatimCall);
  if (wait > 0) {
    await new Promise((r) => setTimeout(r, wait));
  }
  lastNominatimCall = Date.now();
}

export interface GeocodingResult {
  coordinates: Coordinates;
  displayName: string;
  city?: string;
  source: 'geoapify' | 'nominatim';
}

/**
 * Geocoding service: Geoapify (primary, quota-metered) → Nominatim (secondary, 1 req/s).
 * Results are cached to conserve both quotas.
 * See spec §2.2, §2.1.
 */
export class GeocodingService {
  private geoapifyKey: string;

  constructor(geoapifyKey: string = '') {
    this.geoapifyKey = geoapifyKey;
  }

  /** Geocode a free-text address or place name. Returns null if both providers fail. */
  async geocode(query: string): Promise<GeocodingResult | null> {
    const cacheKey = `geocode/${encodeURIComponent(query.toLowerCase().trim())}`;
    const cached = await CacheService.get<GeocodingResult>(cacheKey);
    if (cached) return cached;

    // Try Geoapify first if key is provided
    if (this.geoapifyKey) {
      const result = await this.geoapifyGeocode(query);
      if (result) {
        await CacheService.set(cacheKey, result, CacheTTL.geocoding);
        return result;
      }
    }

    // Fallback to Nominatim (rate-limited, light use only)
    const result = await this.nominatimGeocode(query);
    if (result) {
      await CacheService.set(cacheKey, result, CacheTTL.geocoding);
    }
    return result;
  }

  /** Reverse geocode: coordinates → city/address. */
  async reverseGeocode(coords: Coordinates): Promise<GeocodingResult | null> {
    const cacheKey = `reverse/${coords.latitude.toFixed(4)},${coords.longitude.toFixed(4)}`;
    const cached = await CacheService.get<GeocodingResult>(cacheKey);
    if (cached) return cached;

    if (this.geoapifyKey) {
      const result = await this.geoapifyReverseGeocode(coords);
      if (result) {
        await CacheService.set(cacheKey, result, CacheTTL.geocoding);
        return result;
      }
    }

    const result = await this.nominatimReverseGeocode(coords);
    if (result) {
      await CacheService.set(cacheKey, result, CacheTTL.geocoding);
    }
    return result;
  }

  private async geoapifyGeocode(query: string): Promise<GeocodingResult | null> {
    try {
      const url =
        `https://api.geoapify.com/v1/geocode/search?` +
        `text=${encodeURIComponent(query)}&` +
        `filter=countrycode:ma&` +
        `lang=fr&` +
        `limit=1&` +
        `apiKey=${this.geoapifyKey}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      const json = await res.json();
      const feature = json?.features?.[0];
      if (!feature) return null;
      return {
        coordinates: {
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
        },
        displayName: feature.properties.formatted ?? query,
        city: feature.properties.city ?? feature.properties.county,
        source: 'geoapify',
      };
    } catch {
      return null;
    }
  }

  private async geoapifyReverseGeocode(coords: Coordinates): Promise<GeocodingResult | null> {
    try {
      const url =
        `https://api.geoapify.com/v1/geocode/reverse?` +
        `lat=${coords.latitude}&lon=${coords.longitude}&` +
        `lang=fr&apiKey=${this.geoapifyKey}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      const json = await res.json();
      const feature = json?.features?.[0];
      if (!feature) return null;
      return {
        coordinates: coords,
        displayName: feature.properties.formatted ?? '',
        city: feature.properties.city ?? feature.properties.county,
        source: 'geoapify',
      };
    } catch {
      return null;
    }
  }

  private async nominatimGeocode(query: string): Promise<GeocodingResult | null> {
    await nominatimThrottle();
    try {
      const url =
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(query)}&` +
        `countrycodes=ma&` +
        `format=json&limit=1&addressdetails=1`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'PharmaNear/1.0 (pharmanear.app)',
          Referer: 'https://pharmanear.app',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      const json = await res.json();
      if (!Array.isArray(json) || json.length === 0) return null;
      const item = json[0];
      return {
        coordinates: {
          latitude: parseFloat(item.lat),
          longitude: parseFloat(item.lon),
        },
        displayName: item.display_name,
        city: item.address?.city ?? item.address?.town ?? item.address?.village,
        source: 'nominatim',
      };
    } catch {
      return null;
    }
  }

  private async nominatimReverseGeocode(coords: Coordinates): Promise<GeocodingResult | null> {
    await nominatimThrottle();
    try {
      const url =
        `https://nominatim.openstreetmap.org/reverse?` +
        `lat=${coords.latitude}&lon=${coords.longitude}&` +
        `format=json&addressdetails=1`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'PharmaNear/1.0 (pharmanear.app)',
          Referer: 'https://pharmanear.app',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      const json = await res.json();
      return {
        coordinates: coords,
        displayName: json.display_name ?? '',
        city: json.address?.city ?? json.address?.town ?? json.address?.village,
        source: 'nominatim',
      };
    } catch {
      return null;
    }
  }
}

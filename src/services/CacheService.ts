import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = '@pharmanear/cache/';

interface CacheEntry<T> {
  data: T;
  cachedAt: number;  // ms since epoch
  ttlMs: number;
}

/**
 * Simple TTL-based cache backed by AsyncStorage.
 * Used for Overpass results, geocoding responses, and city data.
 *
 * Overpass: cache 5 minutes for "nearby" queries, 30 minutes for city-level.
 * Geocoding: cache 1 hour.
 * Duty schedules: cache 15 minutes.
 */
export class CacheService {
  static async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(PREFIX + key);
      if (!raw) return null;
      const entry: CacheEntry<T> = JSON.parse(raw);
      const age = Date.now() - entry.cachedAt;
      if (age > entry.ttlMs) {
        // Expired — remove and return null
        await AsyncStorage.removeItem(PREFIX + key);
        return null;
      }
      return entry.data;
    } catch {
      return null;
    }
  }

  static async set<T>(key: string, data: T, ttlMs: number): Promise<void> {
    try {
      const entry: CacheEntry<T> = {
        data,
        cachedAt: Date.now(),
        ttlMs,
      };
      await AsyncStorage.setItem(PREFIX + key, JSON.stringify(entry));
    } catch {
      // Storage full or unavailable — fail silently; cache is best-effort
    }
  }

  static async invalidate(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(PREFIX + key);
    } catch {
      // ignore
    }
  }

  /** Clear all PharmaNear cache entries (not all AsyncStorage keys). */
  static async clearAll(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((k) => k.startsWith(PREFIX));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch {
      // ignore
    }
  }
}

/** Pre-defined TTL values in milliseconds */
export const CacheTTL = {
  nearbyPharmacies: 5 * 60 * 1000,      // 5 minutes
  cityPharmacies: 30 * 60 * 1000,        // 30 minutes
  geocoding: 60 * 60 * 1000,             // 1 hour
  dutySchedule: 15 * 60 * 1000,          // 15 minutes
  medicineCatalogue: 24 * 60 * 60 * 1000, // 24 hours
} as const;

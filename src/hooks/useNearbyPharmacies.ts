import { useState, useCallback, useRef } from 'react';
import type { Pharmacy, UserLocation, BoundingBox } from '../types';
import { boundingBoxFromRadius } from '../utils/haversine';
import { deduplicatePharmacies } from '../utils/normalization';
import { useApp } from '../context/AppContext';

interface UseNearbyPharmaciesResult {
  pharmacies: Pharmacy[];
  isLoading: boolean;
  error: string | null;
  primaryFailed: boolean;
  fetch: (location: UserLocation, radiusMeters?: number) => Promise<void>;
  fetchForBbox: (bbox: BoundingBox, userLocation?: UserLocation) => Promise<void>;
  refresh: () => Promise<void>;
}

/** Default search radius: 2km. */
const DEFAULT_RADIUS = 2000;

export function useNearbyPharmacies(): UseNearbyPharmaciesResult {
  const { pharmacyProvider } = useApp();
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [primaryFailed, setPrimaryFailed] = useState(false);

  // Remember last query for refresh
  const lastQueryRef = useRef<{
    bbox: BoundingBox;
    userLocation?: UserLocation;
  } | null>(null);

  const fetchForBbox = useCallback(
    async (bbox: BoundingBox, userLocation?: UserLocation) => {
      setIsLoading(true);
      setError(null);
      lastQueryRef.current = { bbox, userLocation };
      try {
        const { pharmacies: results, primaryFailed: failed } =
          await pharmacyProvider.fetchPharmacies({
            bbox,
            userLocation: userLocation
              ? { latitude: userLocation.latitude, longitude: userLocation.longitude }
              : undefined,
          });
        setPharmacies(deduplicatePharmacies(results));
        setPrimaryFailed(failed);
      } catch (err) {
        setError('Failed to load pharmacies.');
      } finally {
        setIsLoading(false);
      }
    },
    [pharmacyProvider]
  );

  const fetch = useCallback(
    async (location: UserLocation, radiusMeters: number = DEFAULT_RADIUS) => {
      const bbox = boundingBoxFromRadius(location, radiusMeters);
      await fetchForBbox(bbox, location);
    },
    [fetchForBbox]
  );

  const refresh = useCallback(async () => {
    if (!lastQueryRef.current) return;
    const { bbox, userLocation } = lastQueryRef.current;
    await fetchForBbox(bbox, userLocation);
  }, [fetchForBbox]);

  return { pharmacies, isLoading, error, primaryFailed, fetch, fetchForBbox, refresh };
}

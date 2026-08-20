import { useState, useEffect, useCallback } from 'react';
import { LocationService, type LocationPermissionStatus } from '../services/LocationService';
import type { UserLocation } from '../types';

interface UseLocationResult {
  location: UserLocation | null;
  permissionStatus: LocationPermissionStatus | 'loading';
  error: string | null;
  isLoading: boolean;
  requestPermission: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Hook that manages user location: permission request, one-time fetch, and position watching.
 */
export function useLocation(): UseLocationResult {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<
    LocationPermissionStatus | 'loading'
  >('loading');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchLocation = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const pos = await LocationService.getCurrentPosition();
      setLocation(pos);
    } catch (err) {
      setError('Unable to get current position.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    setPermissionStatus('loading');
    const status = await LocationService.requestPermission();
    setPermissionStatus(status);
    if (status === 'granted') {
      await fetchLocation();
    }
  }, [fetchLocation]);

  // On mount: check existing permission and fetch if already granted
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const status = await LocationService.checkPermission();
      if (cancelled) return;
      setPermissionStatus(status);
      if (status === 'granted') {
        await fetchLocation();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchLocation]);

  // Watch position changes
  useEffect(() => {
    let subscription: Awaited<ReturnType<typeof LocationService.watchPosition>> | null = null;

    if (permissionStatus === 'granted') {
      LocationService.watchPosition(
        (loc) => setLocation(loc),
        () => { /* watch errors are non-critical — last known location remains valid */ }
      ).then((sub) => {
        subscription = sub;
      });
    }

    return () => {
      subscription?.remove();
    };
  }, [permissionStatus]);

  return {
    location,
    permissionStatus,
    error,
    isLoading,
    requestPermission,
    refresh: fetchLocation,
  };
}

import * as ExpoLocation from 'expo-location';
import type { UserLocation } from '../types';

export type LocationPermissionStatus = 'granted' | 'denied' | 'undetermined';

export class LocationService {
  /**
   * Request foreground location permission and return the status.
   */
  static async requestPermission(): Promise<LocationPermissionStatus> {
    const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
    return status as LocationPermissionStatus;
  }

  /**
   * Check current permission status without prompting the user.
   */
  static async checkPermission(): Promise<LocationPermissionStatus> {
    const { status } = await ExpoLocation.getForegroundPermissionsAsync();
    return status as LocationPermissionStatus;
  }

  /**
   * Get current position. Requires permission to have been granted.
   * Accuracy: balanced (good for showing nearby pharmacies; exact GPS not needed).
   */
  static async getCurrentPosition(): Promise<UserLocation> {
    const pos = await ExpoLocation.getCurrentPositionAsync({
      accuracy: ExpoLocation.Accuracy.Balanced,
    });
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      accuracy: pos.coords.accuracy ?? undefined,
      timestamp: pos.timestamp,
    };
  }

  /**
   * Watch position changes. Returns a subscription that must be removed on cleanup.
   * Distance threshold: 50m to avoid excessive re-queries.
   */
  static async watchPosition(
    onLocation: (loc: UserLocation) => void,
    onError?: (err: Error) => void
  ): Promise<ExpoLocation.LocationSubscription> {
    return ExpoLocation.watchPositionAsync(
      {
        accuracy: ExpoLocation.Accuracy.Balanced,
        distanceInterval: 50,        // metres
        timeInterval: 30_000,        // minimum 30s between updates
      },
      (pos) => {
        onLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy ?? undefined,
          timestamp: pos.timestamp,
        });
      }
    );
  }
}

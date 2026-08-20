import type { Coordinates, BoundingBox } from '../types';

const EARTH_RADIUS_METERS = 6_371_000;

/** Returns distance in meters between two lat/lon points. */
export function haversineDistance(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinDLon * sinDLon;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

/**
 * Computes a bounding box around a center point for a given radius in meters.
 * Used to build Overpass API bounding-box queries.
 */
export function boundingBoxFromRadius(
  center: Coordinates,
  radiusMeters: number
): BoundingBox {
  const latDelta = radiusMeters / EARTH_RADIUS_METERS * (180 / Math.PI);
  const lonDelta =
    radiusMeters /
    (EARTH_RADIUS_METERS * Math.cos((center.latitude * Math.PI) / 180)) *
    (180 / Math.PI);

  return {
    south: center.latitude - latDelta,
    north: center.latitude + latDelta,
    west: center.longitude - lonDelta,
    east: center.longitude + lonDelta,
  };
}

/** Sorts an array of items that have a `distanceMeters` field ascending. */
export function sortByDistance<T extends { distanceMeters?: number }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const da = a.distanceMeters ?? Infinity;
    const db = b.distanceMeters ?? Infinity;
    return da - db;
  });
}

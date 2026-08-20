import type { Pharmacy, BoundingBox, Coordinates } from '../../types';

export interface PharmacyQueryOptions {
  /** Bounding box for the spatial query */
  bbox: BoundingBox;
  /** User's current location for distance computation */
  userLocation?: Coordinates;
  /** Max results (hint only — providers may return more) */
  limit?: number;
}

/**
 * Abstract interface that all pharmacy data providers must implement.
 * The factory chooses between OverpassProvider (primary) and GeoapifyProvider (fallback).
 */
export interface IPharmacyProvider {
  readonly name: string;
  fetchPharmacies(options: PharmacyQueryOptions): Promise<Pharmacy[]>;
  searchByName(query: string, city?: string): Promise<Pharmacy[]>;
}

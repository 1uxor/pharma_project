/**
 * Core Pharmacy types — spec §4
 * Every record carries a DataEnvelope so the UI can show confidence/attribution.
 */

export type DataSource =
  | 'osm'          // OpenStreetMap via Overpass
  | 'geoapify'     // Geoapify enrichment
  | 'community'    // Community scrapers / third-party feeds
  | 'pharmacy'     // Pharmacy self-reported via claimed account
  | 'admin';       // Admin-verified against Ordre des Pharmaciens bulletin

export type ConfidenceLevel = 'verified' | 'pharmacy' | 'community';

export interface DataEnvelope {
  source: DataSource;
  sourceName?: string;        // Human-readable source name e.g. "OpenStreetMap", "Hirassa"
  sourceUrl?: string;         // Where to verify / attribution link
  fetchedAt: string;          // ISO 8601
  verifiedAt?: string;        // ISO 8601, only present when confidence === 'verified'
  confidence: ConfidenceLevel;
  isDemo?: boolean;           // true = not real data, for development/demo mode
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DaySchedule {
  /** 0 = Sunday, 1 = Monday, …, 6 = Saturday */
  day: number;
  open: string;       // "HH:MM"
  close: string;      // "HH:MM"
  closed?: boolean;
}

export interface OpeningHours {
  /** Raw OSM opening_hours string e.g. "Mo-Fr 09:00-19:00; Sa 09:00-13:00" */
  raw?: string;
  parsed?: DaySchedule[];
}

export interface Pharmacy {
  id: string;
  name: string;
  nameAr?: string;
  nameFr?: string;
  address: string;
  addressAr?: string;
  city: string;
  neighborhood?: string;
  coordinates: Coordinates;
  phone?: string;
  phone2?: string;
  website?: string;
  openingHours?: OpeningHours;
  /** Computed from openingHours at query time; undefined if hours unknown */
  isOpenNow?: boolean;
  isDuty?: boolean;
  /** Distance in meters from the user's current location */
  distanceMeters?: number;
  envelope: DataEnvelope;
}

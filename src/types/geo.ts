export interface BoundingBox {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface MoroccanCity {
  id: string;
  name: string;
  nameAr: string;
  nameFr: string;
  region: string;
  regionAr: string;
  coordinates: { latitude: number; longitude: number };
  /** Approximate population for sorting "main cities" first */
  population?: number;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
}

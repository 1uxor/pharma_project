import { MOROCCAN_CITIES, searchCities } from '../data/moroccan-cities';
import type { MoroccanCity, Coordinates } from '../types';
import { haversineDistance } from '../utils/haversine';

/**
 * CityDataService — backed by the static Maroc_Regions_Villes_API seed dataset (spec §2.5).
 * For MVP, this is in-memory only. In a future version, sync from the API.
 */
export class CityDataService {
  /** All cities, sorted by population descending. */
  static getAllCities(): MoroccanCity[] {
    return MOROCCAN_CITIES;
  }

  /** Search cities by name (French, Arabic, or English). */
  static searchCities(query: string): MoroccanCity[] {
    return searchCities(query);
  }

  /** Find the nearest city to a coordinate (city-center approximation only). */
  static nearestCity(coords: Coordinates): MoroccanCity | null {
    if (MOROCCAN_CITIES.length === 0) return null;
    let nearest = MOROCCAN_CITIES[0];
    let minDist = haversineDistance(coords, nearest.coordinates);
    for (const city of MOROCCAN_CITIES.slice(1)) {
      const dist = haversineDistance(coords, city.coordinates);
      if (dist < minDist) {
        minDist = dist;
        nearest = city;
      }
    }
    return nearest;
  }

  /** Get cities grouped by region. */
  static getCitiesByRegion(): Map<string, MoroccanCity[]> {
    const map = new Map<string, MoroccanCity[]>();
    for (const city of MOROCCAN_CITIES) {
      const existing = map.get(city.region) ?? [];
      existing.push(city);
      map.set(city.region, existing);
    }
    return map;
  }
}

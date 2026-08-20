import type { Medicine } from '../../types';
import { DEMO_MEDICINES, searchDemoMedicines } from '../../data/demo-medicines';

/**
 * CNOPSCatalogueSource — wraps the CNOPS référentiel des médicaments (spec §2.4).
 *
 * In MVP this uses the bundled demo dataset (marked isDemo: true).
 * To populate with real data:
 *   1. Download the CNOPS XLSX from data.gov.ma
 *   2. Convert to JSON and import into a local SQLite or bundled asset
 *   3. Replace the DEMO_MEDICINES calls below with the real dataset
 *
 * License: ODbL (same as OSM) — attribution required.
 * Caveat: Last confirmed update was 2021. Show price disclaimer at all times.
 */
export class CNOPSCatalogueSource {
  async searchMedicines(query: string): Promise<Medicine[]> {
    // TODO: Replace with real CNOPS dataset import when available
    return searchDemoMedicines(query);
  }

  async getMedicineById(id: string): Promise<Medicine | null> {
    return DEMO_MEDICINES.find((m) => m.id === id) ?? null;
  }

  async getAllMedicines(): Promise<Medicine[]> {
    return DEMO_MEDICINES;
  }
}

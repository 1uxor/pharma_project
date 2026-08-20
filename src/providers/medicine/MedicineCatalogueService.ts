import type { Medicine } from '../../types';
import { CNOPSCatalogueSource } from './CNOPSCatalogueSource';

/**
 * MedicineCatalogueService — merged, deduplicated medicine catalogue.
 *
 * Sources layered by trust (spec §2.4):
 *   1. CNOPS référentiel (most official free source)
 *   2. Community API (bootstrap/demo, MIT license)
 *
 * IMPORTANT medical-safety rules (spec §4, original §39):
 *   - No dosage advice
 *   - No prescribing
 *   - No diagnosis
 *   - Always show "prices may have changed, verify with pharmacist"
 *   - Prescription field from data must be shown, never overridden
 */
export class MedicineCatalogueService {
  private cnops: CNOPSCatalogueSource;

  constructor() {
    this.cnops = new CNOPSCatalogueSource();
  }

  async searchMedicines(query: string): Promise<Medicine[]> {
    const results = await this.cnops.searchMedicines(query);
    return this.deduplicateMedicines(results);
  }

  async getMedicineById(id: string): Promise<Medicine | null> {
    return this.cnops.getMedicineById(id);
  }

  async getAllMedicines(): Promise<Medicine[]> {
    const all = await this.cnops.getAllMedicines();
    return this.deduplicateMedicines(all);
  }

  private deduplicateMedicines(medicines: Medicine[]): Medicine[] {
    const seen = new Map<string, Medicine>();
    for (const m of medicines) {
      const key = `${m.internationalName?.toLowerCase() ?? m.name.toLowerCase()}|${m.dosage ?? ''}|${m.form ?? ''}`;
      if (!seen.has(key)) {
        seen.set(key, m);
      }
    }
    return Array.from(seen.values());
  }
}

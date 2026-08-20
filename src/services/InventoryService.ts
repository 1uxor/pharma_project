import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PharmacyInventory } from '../types';

const KEY_PREFIX = '@pharmanear/inventory/';

/**
 * InventoryService — manages medicine stock reports per pharmacy.
 *
 * Inventory data comes ONLY from:
 *   (a) pharmacy self-report via claimed account (updatedBy: 'pharmacy')
 *   (b) user crowd-report (updatedBy: 'user_report')
 *
 * It is NEVER inferred from the medicine catalogue or any other source (spec §2.6).
 * In MVP, all data is local; a future backend would sync these records.
 */
export class InventoryService {
  private static makeKey(pharmacyId: string): string {
    return KEY_PREFIX + pharmacyId;
  }

  static async getInventoryForPharmacy(pharmacyId: string): Promise<PharmacyInventory[]> {
    try {
      const raw = await AsyncStorage.getItem(this.makeKey(pharmacyId));
      if (!raw) return [];
      return JSON.parse(raw) as PharmacyInventory[];
    } catch {
      return [];
    }
  }

  static async getInventoryForMedicine(
    medicineId: string,
    pharmacyIds: string[]
  ): Promise<Map<string, PharmacyInventory>> {
    const result = new Map<string, PharmacyInventory>();
    for (const pid of pharmacyIds) {
      const inv = await this.getInventoryForPharmacy(pid);
      const match = inv.find((i) => i.medicineId === medicineId);
      if (match) result.set(pid, match);
    }
    return result;
  }

  static async upsertInventoryRecord(record: PharmacyInventory): Promise<void> {
    try {
      const existing = await this.getInventoryForPharmacy(record.pharmacyId);
      const idx = existing.findIndex((i) => i.medicineId === record.medicineId);
      if (idx >= 0) {
        existing[idx] = record;
      } else {
        existing.push(record);
      }
      await AsyncStorage.setItem(this.makeKey(record.pharmacyId), JSON.stringify(existing));
    } catch {
      // ignore
    }
  }
}

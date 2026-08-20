import type { DataEnvelope } from './pharmacy';

export interface Medicine {
  id: string;
  /** Trade name (princeps or générique brand name) */
  name: string;
  nameAr?: string;
  /** International Non-proprietary Name (INN) */
  internationalName?: string;
  /** e.g. "comprimé pelliculé", "sirop", "solution injectable" */
  form?: string;
  dosage?: string;
  manufacturer?: string;
  /** Public pharmacy sale price in MAD (from CNOPS referential, may be stale — see §2.4) */
  publicPrice?: number;
  hospitalPrice?: number;
  reimbursementBase?: number;
  isPrinceps: boolean;
  therapeuticClass?: string;
  prescription?: 'required' | 'optional' | 'none';
  envelope: DataEnvelope;
}

export interface PharmacyInventory {
  pharmacyId: string;
  medicineId: string;
  inStock: boolean;
  /** Rough quantity if reported */
  quantity?: number;
  /** Price charged by this specific pharmacy (may differ from publicPrice) */
  price?: number;
  lastUpdated: string;  // ISO 8601
  updatedBy: 'pharmacy' | 'user_report';
  envelope: DataEnvelope;
}

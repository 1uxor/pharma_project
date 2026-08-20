import type { DataEnvelope } from './pharmacy';

export type DutyType = 'night' | 'weekend' | 'holiday';

/**
 * Represents a pharmacy's on-duty (garde) schedule for a specific date/period.
 * IMPORTANT: Community-sourced duty data must never display the "DE GARDE ✓ verified"
 * badge — only show neutral "reported by [source]" label (spec §2.3, Test 6).
 */
export interface DutySchedule {
  id: string;
  pharmacyId: string;
  pharmacyName: string;
  city: string;
  /** YYYY-MM-DD */
  date: string;
  /** "HH:MM" — start of duty shift (may be "20:00" for night) */
  startTime: string;
  /** "HH:MM" — end of duty shift (may be "08:00" next day) */
  endTime: string;
  type: DutyType;
  envelope: DataEnvelope;
}

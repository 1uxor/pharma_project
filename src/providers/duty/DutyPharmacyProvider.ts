import type { DutySchedule } from '../../types';
import { CommunityDutySource } from './CommunityDutySource';

/**
 * DutyPharmacyProvider — aggregates duty schedules from multiple sources.
 *
 * Architecture (spec §2.3, §2.6):
 *   - CommunityDutySource(s): confidence 'community' — shown with neutral badge
 *   - AdminVerifiedSource (future): confidence 'verified' — shown with green badge
 *   - PharmacySelfReportSource (future): confidence 'pharmacy' — shown with pharmacy badge
 *
 * Test 6 (spec §4.1): In cities where only community data exists, the UI MUST NOT
 * show "DE GARDE ✓ verified". The ConfidenceBadge component checks this.
 */
export class DutyPharmacyProvider {
  private communitySources: CommunityDutySource[];

  constructor(communitySources: CommunityDutySource[] = []) {
    // Default: start with no community sources configured.
    // Integrators add sources after confirming ToS / getting permission.
    this.communitySources = communitySources;
  }

  addCommunitySource(source: CommunityDutySource): void {
    this.communitySources.push(source);
  }

  async fetchDutySchedules(city: string, date: string): Promise<DutySchedule[]> {
    if (this.communitySources.length === 0) {
      return [];  // No sources configured — return empty, not an error
    }

    const results = await Promise.allSettled(
      this.communitySources.map((src) => src.fetchDutyPharmacies(city, date))
    );

    const all: DutySchedule[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled') {
        all.push(...result.value);
      }
    }

    // Sort by start time ascending, then by pharmacy name
    return all.sort((a, b) => {
      if (a.startTime !== b.startTime) return a.startTime.localeCompare(b.startTime);
      return a.pharmacyName.localeCompare(b.pharmacyName);
    });
  }

  /**
   * Returns whether any verified (non-community) source is configured.
   * Used by the UI to show the disclaimer when only community data exists.
   */
  hasVerifiedSource(): boolean {
    return false; // In MVP, no verified source is yet wired up
  }
}

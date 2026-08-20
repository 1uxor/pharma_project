import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { DutySchedule } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../theme';
import { ConfidenceBadge } from './ConfidenceBadge';

interface DutyBadgeProps {
  schedule: DutySchedule;
  /** Show full details (city, time range, source) vs. compact */
  expanded?: boolean;
}

/**
 * Badge for a pharmacy's duty (garde) schedule.
 *
 * CRITICAL (spec §2.3, Test 6):
 * Community data MUST show the neutral "Source communautaire" label and disclaimer,
 * NEVER the green "DE GARDE ✓ Vérifié" badge. This is enforced by ConfidenceBadge.
 */
export function DutyBadge({ schedule, expanded = false }: DutyBadgeProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Moon icon + "De garde" label */}
      <View style={styles.header}>
        <Text style={styles.moonIcon}>🌙</Text>
        <View>
          <Text style={styles.pharmacyName}>{schedule.pharmacyName}</Text>
          {expanded && (
            <Text style={styles.timeRange}>
              {schedule.startTime} → {schedule.endTime}
            </Text>
          )}
        </View>
      </View>

      <ConfidenceBadge envelope={schedule.envelope} showSource />

      {expanded && schedule.envelope.confidence === 'community' && (
        <Text style={styles.disclaimer}>
          {t('duty.disclaimer')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing['2'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['2'],
  },
  moonIcon: {
    fontSize: 18,
  },
  pharmacyName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  timeRange: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.duty,
    marginTop: 1,
  },
  disclaimer: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    backgroundColor: '#FDE8DC',
    borderRadius: Radius.sm,
    padding: Spacing['2'],
    lineHeight: 18,
    borderLeftWidth: 3,
    borderLeftColor: Colors.duty,
  },
});

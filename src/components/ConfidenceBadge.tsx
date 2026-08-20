import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { ConfidenceLevel, DataEnvelope } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../theme';
import { formatRelativeTime } from '../utils/formatting';

interface ConfidenceBadgeProps {
  envelope: DataEnvelope;
  /** When true, shows the full "Reported by [source], updated [time]" line (for duty screen) */
  showSource?: boolean;
}

/**
 * Displays the confidence level of a data record.
 *
 * CRITICAL (spec §2.3, Test 6):
 *   - 'verified' → green "✓ Vérifié" badge (admin cross-checked only)
 *   - 'pharmacy' → teal "Signalé par la pharmacie" badge
 *   - 'community' → neutral gray badge — NEVER the green verified style
 *
 * This component enforces that rule: confidence must be explicitly 'verified'
 * to show the verified badge — it will not be inferred.
 */
export function ConfidenceBadge({ envelope, showSource = false }: ConfidenceBadgeProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'fr' | 'ar' | 'en';

  const badgeStyle = getBadgeStyle(envelope.confidence);

  return (
    <View>
      <View style={[styles.badge, badgeStyle.container]}>
        {envelope.confidence === 'verified' && (
          <Text style={[styles.checkmark, { color: badgeStyle.textColor }]}>✓ </Text>
        )}
        <Text style={[styles.text, { color: badgeStyle.textColor }]}>
          {getBadgeLabel(envelope.confidence, t)}
        </Text>
      </View>

      {showSource && envelope.sourceName && (
        <Text style={styles.sourceText}>
          {t('duty.reportedBy', { source: envelope.sourceName })}{' '}
          · {formatRelativeTime(envelope.fetchedAt, lang)}
        </Text>
      )}
    </View>
  );
}

function getBadgeStyle(confidence: ConfidenceLevel): {
  container: object;
  textColor: string;
} {
  switch (confidence) {
    case 'verified':
      return {
        container: { backgroundColor: Colors.confidenceVerifiedBg },
        textColor: Colors.confidenceVerified,
      };
    case 'pharmacy':
      return {
        container: { backgroundColor: Colors.confidencePharmacyBg },
        textColor: Colors.confidencePharmacy,
      };
    case 'community':
    default:
      return {
        container: { backgroundColor: Colors.confidenceCommunityBg },
        textColor: Colors.confidenceCommunity,
      };
  }
}

function getBadgeLabel(
  confidence: ConfidenceLevel,
  t: (key: string) => string
): string {
  switch (confidence) {
    case 'verified':
      return t('duty.verifiedBadge');
    case 'pharmacy':
      return t('pharmacy.dataSource');
    case 'community':
    default:
      return t('duty.communityBadge');
  }
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing['2'],
    paddingVertical: 2,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  checkmark: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
  },
  sourceText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 4,
  },
});

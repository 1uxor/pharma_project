import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../theme';

interface OpenStatusBadgeProps {
  isOpen?: boolean;
  isDuty?: boolean;
  compact?: boolean;
}

export function OpenStatusBadge({ isOpen, isDuty, compact = false }: OpenStatusBadgeProps) {
  const { t } = useTranslation();

  if (isDuty) {
    return (
      <View style={[styles.badge, styles.dutyBadge, compact && styles.compact]}>
        <Text style={[styles.text, styles.dutyText, compact && styles.compactText]}>
          {t('pharmacy.dutyNow')}
        </Text>
      </View>
    );
  }

  if (isOpen === true) {
    return (
      <View style={[styles.badge, styles.openBadge, compact && styles.compact]}>
        <View style={styles.dot} />
        <Text style={[styles.text, styles.openText, compact && styles.compactText]}>
          {t('pharmacy.open')}
        </Text>
      </View>
    );
  }

  if (isOpen === false) {
    return (
      <View style={[styles.badge, styles.closedBadge, compact && styles.compact]}>
        <Text style={[styles.text, styles.closedText, compact && styles.compactText]}>
          {t('pharmacy.closed')}
        </Text>
      </View>
    );
  }

  // isOpen === undefined: hours unknown
  return (
    <View style={[styles.badge, styles.unknownBadge, compact && styles.compact]}>
      <Text style={[styles.text, styles.unknownText, compact && styles.compactText]}>
        {t('pharmacy.hoursUnknown')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing['2'],
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  compact: {
    paddingHorizontal: Spacing['1'],
    paddingVertical: 2,
  },
  text: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    letterSpacing: 0.2,
  },
  compactText: {
    fontSize: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.statusOpen,
    marginRight: 4,
  },
  openBadge: { backgroundColor: Colors.statusOpenBg },
  openText: { color: Colors.statusOpen },
  closedBadge: { backgroundColor: Colors.statusClosedBg },
  closedText: { color: Colors.statusClosed },
  unknownBadge: { backgroundColor: Colors.statusUnknownBg },
  unknownText: { color: Colors.statusUnknown },
  dutyBadge: { backgroundColor: '#FDE8DC' },
  dutyText: { color: Colors.duty },
});

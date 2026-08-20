import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, FontFamily, FontSize, Spacing } from '../theme';

interface EmptyStateProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Zellige watermark style as spec §3.2 — subtle star motif */
  showWatermark?: boolean;
}

/**
 * Empty-state component used throughout the app when lists have no results.
 * The zellige star motif is shown as a low-opacity (4%) watermark only here (spec §3.2).
 */
export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  showWatermark = true,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {/* Zellige star watermark — 4% opacity, structural not decorative (spec §3.2) */}
      {showWatermark && (
        <Text style={styles.watermark} accessibilityElementsHidden>
          ✦
        </Text>
      )}

      <View style={styles.icon}>
        {/* Simple pharmacy cross icon */}
        <View style={styles.crossH} />
        <View style={styles.crossV} />
      </View>

      <Text style={styles.title}>{title}</Text>

      {message && <Text style={styles.message}>{message}</Text>}

      {actionLabel && onAction && (
        <TouchableOpacity
          style={styles.action}
          onPress={onAction}
          accessibilityRole="button"
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing['8'],
  },
  watermark: {
    position: 'absolute',
    fontSize: 160,
    color: Colors.zelligeTint,
    lineHeight: 180,
    top: '50%',
    marginTop: -90,
  },
  icon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 14,
    marginBottom: Spacing['4'],
  },
  crossH: {
    position: 'absolute',
    width: 24,
    height: 5,
    backgroundColor: Colors.textTertiary,
    borderRadius: 2.5,
  },
  crossV: {
    position: 'absolute',
    width: 5,
    height: 24,
    backgroundColor: Colors.textTertiary,
    borderRadius: 2.5,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing['2'],
  },
  message: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing['5'],
  },
  action: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing['6'],
    paddingVertical: Spacing['3'],
    borderRadius: 20,
  },
  actionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textInverse,
  },
});

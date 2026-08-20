import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../theme';

export interface FilterChip {
  key: string;
  label: string;
  active: boolean;
}

interface FilterChipsProps {
  chips: FilterChip[];
  onToggle: (key: string) => void;
}

export function FilterChips({ chips, onToggle }: FilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {chips.map((chip) => (
        <TouchableOpacity
          key={chip.key}
          style={[styles.chip, chip.active && styles.chipActive]}
          onPress={() => onToggle(chip.key)}
          activeOpacity={0.75}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: chip.active }}
          accessibilityLabel={chip.label}
        >
          {chip.active && <Text style={styles.checkmark}>✓ </Text>}
          <Text style={[styles.label, chip.active && styles.labelActive]}>
            {chip.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: Spacing['4'],
    gap: Spacing['2'],
    paddingVertical: Spacing['1'],
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing['3'],
    paddingVertical: Spacing['2'],
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: Colors.surface,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  labelActive: {
    color: Colors.surface,
  },
});

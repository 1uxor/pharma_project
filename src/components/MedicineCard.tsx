import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Medicine } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from '../theme';
import { formatPrice } from '../utils/formatting';

interface MedicineCardProps {
  medicine: Medicine;
  onPress: (medicine: Medicine) => void;
}

export function MedicineCard({ medicine, onPress }: MedicineCardProps) {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(medicine)}
      activeOpacity={0.85}
      accessibilityRole="button"
    >
      {/* Left accent — green for princeps, teal for generic */}
      <View style={[styles.accentBar, medicine.isPrinceps && styles.accentPrinceps]} />

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.nameBlock}>
            <Text style={styles.name} numberOfLines={2}>
              {medicine.name}
            </Text>
            {medicine.internationalName && (
              <Text style={styles.inn} numberOfLines={1}>
                {medicine.internationalName}
              </Text>
            )}
          </View>

          <View style={styles.typeBadge}>
            <Text style={[styles.typeBadgeText, medicine.isPrinceps && styles.typeTextPrinceps]}>
              {medicine.isPrinceps ? t('medicines.princeps') : t('medicines.generic')}
            </Text>
          </View>
        </View>

        <View style={styles.details}>
          {medicine.form && (
            <Text style={styles.detail}>{medicine.form}</Text>
          )}
          {medicine.dosage && (
            <Text style={[styles.detail, medicine.form && styles.detailSeparator]}>
              {medicine.dosage}
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          {medicine.publicPrice !== undefined && (
            <Text style={styles.price}>{formatPrice(medicine.publicPrice)}</Text>
          )}
          <View style={styles.prescriptionBadge}>
            <Text style={[styles.prescriptionText,
              medicine.prescription === 'required' && styles.rxText]}>
              {medicine.prescription === 'required'
                ? t('medicines.prescription')
                : t('medicines.otc')}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 8,
    marginBottom: Spacing['3'],
    overflow: 'hidden',
    ...Shadow.sm,
  },
  accentBar: {
    width: 4,
    backgroundColor: Colors.secondary,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 8,
  },
  accentPrinceps: {
    backgroundColor: Colors.primary,
  },
  content: {
    flex: 1,
    padding: Spacing['3'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing['1'],
  },
  nameBlock: {
    flex: 1,
    marginRight: Spacing['2'],
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  inn: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  typeBadge: {
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: Spacing['2'],
    paddingVertical: 2,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  typeBadgeText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.secondary,
  },
  typeTextPrinceps: {
    color: Colors.primary,
  },
  details: {
    flexDirection: 'row',
    marginBottom: Spacing['2'],
  },
  detail: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  detailSeparator: {
    marginLeft: Spacing['1'],
    paddingLeft: Spacing['1'],
    borderLeftWidth: 1,
    borderLeftColor: Colors.border,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['2'],
  },
  price: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  prescriptionBadge: {
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: Spacing['2'],
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  prescriptionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  rxText: {
    color: Colors.statusClosingSoon,
  },
});

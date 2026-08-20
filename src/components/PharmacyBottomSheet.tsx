import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Linking,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Pharmacy } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from '../theme';
import { formatDistance, formatMoroccanPhone } from '../utils/formatting';
import { OpenStatusBadge } from './OpenStatusBadge';
import { useFavorites } from '../hooks/useFavorites';

interface PharmacyBottomSheetProps {
  pharmacy: Pharmacy | null;
  onClose: () => void;
  onViewDetails: (pharmacy: Pharmacy) => void;
}

export function PharmacyBottomSheet({
  pharmacy,
  onClose,
  onViewDetails,
}: PharmacyBottomSheetProps) {
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite } = useFavorites();

  if (!pharmacy) return null;

  const fav = isFavorite(pharmacy.id);

  const openPhone = () => {
    if (pharmacy.phone) {
      Linking.openURL(`tel:${pharmacy.phone}`);
    }
  };

  const openDirections = () => {
    const { latitude, longitude } = pharmacy.coordinates;
    const label = encodeURIComponent(pharmacy.name);
    const url =
      Platform.OS === 'ios'
        ? `maps:?q=${label}&ll=${latitude},${longitude}`
        : `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`;
    Linking.openURL(url).catch(() => {
      // Fallback to Google Maps web
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
      );
    });
  };

  return (
    <Modal
      visible={!!pharmacy}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

      <View style={styles.sheet}>
        {/* Drag handle */}
        <View style={styles.handle} />

        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.nameBlock}>
              <Text style={styles.name}>{pharmacy.name}</Text>
              {pharmacy.distanceMeters !== undefined && (
                <Text style={styles.distance}>
                  {formatDistance(pharmacy.distanceMeters)}
                </Text>
              )}
            </View>
            <TouchableOpacity
              onPress={() => toggleFavorite(pharmacy.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
            >
              <Text style={[styles.favIcon, fav && styles.favIconActive]}>
                {fav ? '♥' : '♡'}
              </Text>
            </TouchableOpacity>
          </View>

          <OpenStatusBadge isOpen={pharmacy.isOpenNow} isDuty={pharmacy.isDuty} />

          {/* Address */}
          {pharmacy.address ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>{t('pharmacy.address')}</Text>
              <Text style={styles.rowValue}>{pharmacy.address}</Text>
            </View>
          ) : null}

          {/* Phone */}
          {pharmacy.phone ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>{t('pharmacy.phone')}</Text>
              <Text style={styles.rowValue}>
                {formatMoroccanPhone(pharmacy.phone)}
              </Text>
            </View>
          ) : null}

          {/* Action buttons */}
          <View style={styles.actions}>
            {pharmacy.phone && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.callBtn]}
                onPress={openPhone}
                accessibilityRole="button"
              >
                <Text style={styles.actionBtnText}>{t('pharmacy.callPharmacy')}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionBtn, styles.directionsBtn]}
              onPress={openDirections}
              accessibilityRole="button"
            >
              <Text style={[styles.actionBtnText, styles.directionsBtnText]}>
                {t('pharmacy.getDirections')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* View full details */}
          <TouchableOpacity
            style={styles.detailsLink}
            onPress={() => onViewDetails(pharmacy)}
            accessibilityRole="button"
          >
            <Text style={styles.detailsLinkText}>{t('actions.seeAll')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27, 35, 32, 0.4)',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing['5'],
    paddingBottom: Spacing['8'],
    paddingTop: Spacing['2'],
    maxHeight: '60%',
    ...Shadow.lg,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing['4'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing['3'],
  },
  nameBlock: {
    flex: 1,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  distance: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  favIcon: {
    fontSize: 24,
    color: Colors.textTertiary,
    marginLeft: Spacing['3'],
  },
  favIconActive: {
    color: Colors.duty,
  },
  row: {
    flexDirection: 'row',
    marginTop: Spacing['3'],
  },
  rowLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    width: 90,
  },
  rowValue: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing['3'],
    marginTop: Spacing['5'],
  },
  actionBtn: {
    flex: 1,
    paddingVertical: Spacing['3'],
    borderRadius: Radius.xl,
    alignItems: 'center',
  },
  callBtn: {
    backgroundColor: Colors.primary,
  },
  directionsBtn: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  actionBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.textInverse,
  },
  directionsBtnText: {
    color: Colors.primary,
  },
  detailsLink: {
    alignItems: 'center',
    paddingVertical: Spacing['4'],
  },
  detailsLinkText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textDecorationLine: 'underline',
  },
});

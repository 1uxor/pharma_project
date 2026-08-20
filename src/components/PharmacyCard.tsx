import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Pharmacy } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from '../theme';
import { formatDistance, formatMoroccanPhone } from '../utils/formatting';
import { OpenStatusBadge } from './OpenStatusBadge';
import { useFavorites } from '../hooks/useFavorites';

interface PharmacyCardProps {
  pharmacy: Pharmacy;
  onPress: (pharmacy: Pharmacy) => void;
  showFavoriteButton?: boolean;
}

export function PharmacyCard({
  pharmacy,
  onPress,
  showFavoriteButton = true,
}: PharmacyCardProps) {
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(pharmacy.id);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(pharmacy)}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${pharmacy.name}, ${pharmacy.city}`}
    >
      {/* Left accent bar */}
      <View style={[styles.accentBar, pharmacy.isDuty && styles.accentBarDuty]} />

      <View style={styles.content}>
        {/* Header row */}
        <View style={styles.header}>
          <View style={styles.nameContainer}>
            <Text style={styles.name} numberOfLines={1}>
              {pharmacy.name}
            </Text>
            {pharmacy.neighborhood && (
              <Text style={styles.neighborhood} numberOfLines={1}>
                {pharmacy.neighborhood}
              </Text>
            )}
          </View>

          <View style={styles.headerRight}>
            {pharmacy.distanceMeters !== undefined && (
              <Text style={styles.distance}>
                {formatDistance(pharmacy.distanceMeters)}
              </Text>
            )}
            {showFavoriteButton && (
              <TouchableOpacity
                onPress={() => toggleFavorite(pharmacy.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={
                  fav
                    ? t('pharmacy.removeFromFavorites')
                    : t('pharmacy.addToFavorites')
                }
              >
                <Text style={[styles.favoriteIcon, fav && styles.favoriteIconActive]}>
                  {fav ? '♥' : '♡'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Address */}
        {pharmacy.address ? (
          <Text style={styles.address} numberOfLines={1}>
            {pharmacy.address}
          </Text>
        ) : null}

        {/* Phone */}
        {pharmacy.phone ? (
          <Text style={styles.phone} numberOfLines={1}>
            {formatMoroccanPhone(pharmacy.phone)}
          </Text>
        ) : null}

        {/* Footer: status badges */}
        <View style={styles.footer}>
          <OpenStatusBadge isOpen={pharmacy.isOpenNow} isDuty={pharmacy.isDuty} compact />
          {pharmacy.envelope.isDemo && (
            <View style={styles.demoBadge}>
              <Text style={styles.demoText}>DÉMO</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    // Muqarnas-inspired: three corners 20, one corner 8 (bottom-left)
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
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 8,
  },
  accentBarDuty: {
    backgroundColor: Colors.duty,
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
  nameContainer: {
    flex: 1,
    marginRight: Spacing['2'],
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  neighborhood: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  distance: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  favoriteIcon: {
    fontSize: 20,
    color: Colors.textTertiary,
    lineHeight: 22,
  },
  favoriteIconActive: {
    color: Colors.duty,
  },
  address: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing['1'],
  },
  phone: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginBottom: Spacing['2'],
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['2'],
    flexWrap: 'wrap',
  },
  demoBadge: {
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  demoText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    color: '#856404',
    letterSpacing: 0.5,
  },
});

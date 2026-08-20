import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PharmacyInventory } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from '../theme';
import { OpenStatusBadge } from '../components/OpenStatusBadge';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { useFavorites } from '../hooks/useFavorites';
import { InventoryService } from '../services/InventoryService';
import { formatMoroccanPhone, formatWeekday } from '../utils/formatting';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PharmacyDetail'>;

export function PharmacyDetailScreen({ route, navigation }: Props) {
  const { pharmacy } = route.params;
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [inventory, setInventory] = useState<PharmacyInventory[]>([]);
  const fav = isFavorite(pharmacy.id);

  useEffect(() => {
    navigation.setOptions({
      title: pharmacy.name,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => toggleFavorite(pharmacy.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: 22, color: fav ? Colors.duty : Colors.textTertiary }}>
            {fav ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [fav, navigation, pharmacy, toggleFavorite]);

  useEffect(() => {
    InventoryService.getInventoryForPharmacy(pharmacy.id).then(setInventory);
  }, [pharmacy.id]);

  const callPharmacy = () => {
    if (pharmacy.phone) Linking.openURL(`tel:${pharmacy.phone}`);
  };

  const openInGoogleMaps = () => {
    const { latitude, longitude } = pharmacy.coordinates;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`);
  };

  const openInAppleMaps = () => {
    const { latitude, longitude } = pharmacy.coordinates;
    const label = encodeURIComponent(pharmacy.name);
    Linking.openURL(`maps:?q=${label}&ll=${latitude},${longitude}`);
  };

  const openInWaze = () => {
    const { latitude, longitude } = pharmacy.coordinates;
    Linking.openURL(`waze://?ll=${latitude},${longitude}&navigate=yes`);
  };

  const reportInaccuracy = () => {
    Alert.alert(
      t('pharmacy.reportInaccuracy'),
      'Cette fonctionnalité sera disponible dans une prochaine version.',
      [{ text: 'OK' }]
    );
  };

  const lang = i18n.language as 'fr' | 'ar' | 'en';

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Status */}
      <View style={styles.statusRow}>
        <OpenStatusBadge isOpen={pharmacy.isOpenNow} isDuty={pharmacy.isDuty} />
        <ConfidenceBadge envelope={pharmacy.envelope} />
      </View>

      {/* Address */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{t('pharmacy.address')}</Text>
        <Text style={styles.detail}>
          {pharmacy.address || t('pharmacy.noAddress')}
        </Text>
        {pharmacy.city && (
          <Text style={styles.subDetail}>{pharmacy.city}</Text>
        )}
      </View>

      {/* Phone */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{t('pharmacy.phone')}</Text>
        {pharmacy.phone ? (
          <TouchableOpacity onPress={callPharmacy}>
            <Text style={styles.phoneLink}>
              {formatMoroccanPhone(pharmacy.phone)}
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.detail}>{t('pharmacy.noPhone')}</Text>
        )}
        {pharmacy.phone2 && (
          <TouchableOpacity onPress={() => Linking.openURL(`tel:${pharmacy.phone2}`)}>
            <Text style={[styles.phoneLink, { marginTop: 4 }]}>
              {formatMoroccanPhone(pharmacy.phone2)}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Opening hours */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{t('pharmacy.hours')}</Text>
        {pharmacy.openingHours?.parsed?.length ? (
          pharmacy.openingHours.parsed.map((day) => (
            <View key={day.day} style={styles.hoursRow}>
              <Text style={styles.hoursDay}>{formatWeekday(day.day, lang)}</Text>
              <Text style={[styles.hoursTime, day.closed && styles.closed]}>
                {day.closed ? t('pharmacy.closed') : `${day.open} – ${day.close}`}
              </Text>
            </View>
          ))
        ) : pharmacy.openingHours?.raw ? (
          <Text style={styles.detail}>{pharmacy.openingHours.raw}</Text>
        ) : (
          <Text style={styles.detail}>{t('pharmacy.noHours')}</Text>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsCard}>
        <Text style={styles.sectionTitle}>{t('pharmacy.getDirections')}</Text>
        <View style={styles.directionsRow}>
          <TouchableOpacity style={styles.directionsBtn} onPress={openInGoogleMaps}>
            <Text style={styles.directionsBtnText}>Google Maps</Text>
          </TouchableOpacity>
          {Platform.OS === 'ios' && (
            <TouchableOpacity style={styles.directionsBtn} onPress={openInAppleMaps}>
              <Text style={styles.directionsBtnText}>Apple Maps</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.directionsBtn} onPress={openInWaze}>
            <Text style={styles.directionsBtnText}>Waze</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Inventory */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{t('pharmacy.inventory')}</Text>
        {inventory.length > 0 ? (
          inventory.map((item) => (
            <View key={item.medicineId} style={styles.inventoryRow}>
              <Text style={styles.inventoryId}>{item.medicineId}</Text>
              <Text style={[
                styles.stockStatus,
                item.inStock ? styles.inStock : styles.outOfStock,
              ]}>
                {item.inStock ? t('medicines.inStock') : t('medicines.outOfStock')}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.detail}>{t('pharmacy.noInventory')}</Text>
        )}
      </View>

      {/* Data source */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>{t('pharmacy.dataSource')}</Text>
        <ConfidenceBadge envelope={pharmacy.envelope} showSource />
      </View>

      {/* Report inaccuracy */}
      <TouchableOpacity style={styles.reportBtn} onPress={reportInaccuracy}>
        <Text style={styles.reportBtnText}>{t('pharmacy.reportInaccuracy')}</Text>
      </TouchableOpacity>

      {/* Medical safety disclaimer — no diagnosis/dosage/prescribing */}
      <Text style={styles.safetyNote}>
        PharmaNear est un service de localisation uniquement. Consultez toujours un pharmacien ou un médecin pour tout conseil médical, dosage ou prescription.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing['4'],
    paddingBottom: Spacing['10'],
    gap: Spacing['3'],
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing['2'],
    marginBottom: Spacing['2'],
  },
  card: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 8,
    padding: Spacing['4'],
    ...Shadow.sm,
  },
  actionsCard: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 8,
    padding: Spacing['4'],
    ...Shadow.sm,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing['2'],
  },
  detail: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  subDetail: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  phoneLink: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  hoursDay: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    width: 40,
  },
  hoursTime: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  closed: {
    color: Colors.statusClosed,
  },
  directionsRow: {
    flexDirection: 'row',
    gap: Spacing['2'],
    flexWrap: 'wrap',
  },
  directionsBtn: {
    flex: 1,
    minWidth: 100,
    paddingVertical: Spacing['2'],
    paddingHorizontal: Spacing['3'],
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
  },
  directionsBtnText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  inventoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  inventoryId: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  stockStatus: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  inStock: {
    color: Colors.statusOpen,
  },
  outOfStock: {
    color: Colors.statusClosed,
  },
  reportBtn: {
    alignItems: 'center',
    paddingVertical: Spacing['3'],
  },
  reportBtnText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textDecorationLine: 'underline',
  },
  safetyNote: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: Spacing['2'],
  },
});

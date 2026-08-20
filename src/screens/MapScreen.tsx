import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import MapView, { Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Pharmacy, BoundingBox } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from '../theme';
import { PharmacyMarker } from '../components/PharmacyMarker';
import { PharmacyBottomSheet } from '../components/PharmacyBottomSheet';
import { AttributionFooter } from '../components/AttributionFooter';
import { FilterChips, type FilterChip } from '../components/FilterChips';
import { useLocation } from '../hooks/useLocation';
import { useNearbyPharmacies } from '../hooks/useNearbyPharmacies';
import { throttle } from '../utils/debounce';
import type { RootStackParamList } from '../navigation/types';

type MapScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PharmacyDetail'>;

interface MapScreenProps {
  navigation: MapScreenNavigationProp;
}

// Morocco center — default region before GPS fix
const MOROCCO_DEFAULT_REGION: Region = {
  latitude: 31.7917,
  longitude: -7.0926,
  latitudeDelta: 8,
  longitudeDelta: 8,
};

export function MapScreen({ navigation }: MapScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const { location, permissionStatus, requestPermission } = useLocation();
  const { pharmacies, isLoading, fetchForBbox } = useNearbyPharmacies();
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [filters, setFilters] = useState({ openNow: false, duty: false });
  const [currentRegion, setCurrentRegion] = useState<Region>(MOROCCO_DEFAULT_REGION);

  // Center on user location when obtained
  useEffect(() => {
    if (location && mapRef.current) {
      const region: Region = {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };
      mapRef.current.animateToRegion(region, 600);
    }
  }, [location]);

  // Fetch pharmacies when region changes (throttled)
  const fetchForRegion = useCallback(
    throttle(async (region: Region) => {
      const halfLat = region.latitudeDelta / 2;
      const halfLon = region.longitudeDelta / 2;
      const bbox: BoundingBox = {
        south: region.latitude - halfLat,
        north: region.latitude + halfLat,
        west: region.longitude - halfLon,
        east: region.longitude + halfLon,
      };
      await fetchForBbox(bbox, location ?? undefined);
    }, 3000), // throttle: at most one Overpass query per 3 seconds
    [fetchForBbox, location]
  );

  const handleRegionChangeComplete = useCallback(
    (region: Region) => {
      setCurrentRegion(region);
      fetchForRegion(region);
    },
    [fetchForRegion]
  );

  const handleRecenter = useCallback(() => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        400
      );
    } else if (permissionStatus !== 'granted') {
      requestPermission();
    }
  }, [location, permissionStatus, requestPermission]);

  const toggleFilter = (key: string) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  // Apply filters
  const visiblePharmacies = pharmacies.filter((p) => {
    if (filters.openNow && p.isOpenNow !== true) return false;
    if (filters.duty && !p.isDuty) return false;
    return true;
  });

  const filterChips: FilterChip[] = [
    { key: 'openNow', label: t('list.filterOpenNow'), active: filters.openNow },
    { key: 'duty', label: t('list.filterDuty'), active: filters.duty },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={MOROCCO_DEFAULT_REGION}
        onRegionChangeComplete={handleRegionChangeComplete}
        showsUserLocation={permissionStatus === 'granted'}
        showsMyLocationButton={false}
        showsCompass={false}
      >
        {visiblePharmacies.map((pharmacy) => (
          <PharmacyMarker
            key={pharmacy.id}
            pharmacy={pharmacy}
            isSelected={selectedPharmacy?.id === pharmacy.id}
            onPress={(p) => setSelectedPharmacy(p)}
          />
        ))}
      </MapView>

      {/* Filter chips overlay */}
      <View style={[styles.filtersContainer, { top: insets.top + Spacing['3'] }]}>
        <FilterChips chips={filterChips} onToggle={toggleFilter} />
      </View>

      {/* Loading indicator */}
      {isLoading && (
        <View style={styles.loadingBadge}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>{t('map.loadingPharmacies')}</Text>
        </View>
      )}

      {/* Recenter button — zellige corner-cut (spec §3.2) */}
      <TouchableOpacity
        style={[styles.recenterBtn, { bottom: insets.bottom + 100 }]}
        onPress={handleRecenter}
        accessibilityRole="button"
        accessibilityLabel={t('map.recenter')}
      >
        {/* Location crosshair icon */}
        <View style={styles.crosshairH} />
        <View style={styles.crosshairV} />
        <View style={styles.crosshairCenter} />
      </TouchableOpacity>

      {/* Attribution — required by ODbL (spec §2.1) */}
      <View style={[styles.attribution, { bottom: insets.bottom + 50 }]}>
        <AttributionFooter />
      </View>

      {/* Bottom sheet for selected pharmacy */}
      <PharmacyBottomSheet
        pharmacy={selectedPharmacy}
        onClose={() => setSelectedPharmacy(null)}
        onViewDetails={(p) => {
          setSelectedPharmacy(null);
          navigation.navigate('PharmacyDetail', { pharmacy: p });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  filtersContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  loadingBadge: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['2'],
    borderRadius: Radius.full,
    gap: Spacing['2'],
    ...Shadow.md,
  },
  loadingText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  recenterBtn: {
    position: 'absolute',
    right: Spacing['4'],
    width: 44,
    height: 44,
    backgroundColor: Colors.surface,
    // Zellige corner-cut shape: three round corners, one small (spec §3.2)
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    borderBottomRightRadius: Radius.lg,
    borderBottomLeftRadius: Radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  crosshairH: {
    position: 'absolute',
    width: 18,
    height: 2,
    backgroundColor: Colors.primary,
    borderRadius: 1,
  },
  crosshairV: {
    position: 'absolute',
    width: 2,
    height: 18,
    backgroundColor: Colors.primary,
    borderRadius: 1,
  },
  crosshairCenter: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  attribution: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});

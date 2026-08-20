import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Pharmacy } from '../types';
import { Colors, FontFamily, FontSize, Spacing } from '../theme';
import { PharmacyCard } from '../components/PharmacyCard';
import { EmptyState } from '../components/EmptyState';
import { useFavorites } from '../hooks/useFavorites';
import { useApp } from '../context/AppContext';
import { useLocation } from '../hooks/useLocation';
import { haversineDistance } from '../utils/haversine';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RootStackParamList } from '../navigation/types';

type FavoritesNavProp = NativeStackNavigationProp<RootStackParamList>;

interface Props {
  navigation: FavoritesNavProp;
}

const PHARMACY_CACHE_PREFIX = '@pharmanear/cache/';

export function FavoritesScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { favoriteIds } = useFavorites();
  const { location } = useLocation();
  const [favoritePharmacies, setFavoritePharmacies] = useState<Pharmacy[]>([]);

  // Try to load cached pharmacy data for each favorite ID
  useEffect(() => {
    if (favoriteIds.length === 0) {
      setFavoritePharmacies([]);
      return;
    }

    // Attempt to recover pharmacy objects from cache entries
    const recover = async () => {
      const found: Pharmacy[] = [];
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((k) => k.startsWith(PHARMACY_CACHE_PREFIX));
      for (const key of cacheKeys) {
        const raw = await AsyncStorage.getItem(key);
        if (!raw) continue;
        try {
          const entry = JSON.parse(raw);
          const pharmacies: Pharmacy[] = Array.isArray(entry.data) ? entry.data : [];
          for (const p of pharmacies) {
            if (favoriteIds.includes(p.id) && !found.find((f) => f.id === p.id)) {
              const withDist: Pharmacy = location
                ? {
                    ...p,
                    distanceMeters: haversineDistance(location, p.coordinates),
                  }
                : p;
              found.push(withDist);
            }
          }
        } catch {
          // corrupted cache entry
        }
      }
      setFavoritePharmacies(found);
    };

    recover();
  }, [favoriteIds, location]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('favorites.title')}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings')}
          accessibilityRole="button"
          accessibilityLabel={t('actions.settings')}
        >
          <Text style={styles.settingsIcon}>⚙</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={favoritePharmacies}
        renderItem={({ item }) => (
          <PharmacyCard
            pharmacy={item}
            onPress={(p) => navigation.navigate('PharmacyDetail', { pharmacy: p })}
          />
        )}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <EmptyState
            title={t('favorites.empty')}
            message={
              favoriteIds.length > 0
                ? "Vos pharmacies favorites s'afficheront ici après votre prochaine recherche."
                : t('favorites.emptyHint')
            }
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing['4'],
    paddingTop: Spacing['3'],
    paddingBottom: Spacing['2'],
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
  },
  settingsIcon: {
    fontSize: 22,
    color: Colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: Spacing['4'],
    paddingBottom: Spacing['8'],
    flexGrow: 1,
  },
});

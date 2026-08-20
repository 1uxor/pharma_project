import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Pharmacy } from '../types';
import { Colors, FontFamily, FontSize, Spacing } from '../theme';
import { SearchBar } from '../components/SearchBar';
import { PharmacyCard } from '../components/PharmacyCard';
import { FilterChips, type FilterChip } from '../components/FilterChips';
import { PharmacyListSkeleton } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { useLocation } from '../hooks/useLocation';
import { useNearbyPharmacies } from '../hooks/useNearbyPharmacies';
import { useSearch } from '../hooks/useSearch';
import { sortByDistance } from '../utils/haversine';
import type { RootStackParamList } from '../navigation/types';

type ListScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PharmacyDetail'>;

interface ListScreenProps {
  navigation: ListScreenNavigationProp;
}

export function ListScreen({ navigation }: ListScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { location, requestPermission } = useLocation();
  const {
    pharmacies: nearbyPharmacies,
    isLoading: isLoadingNearby,
    fetch: fetchNearby,
    refresh,
  } = useNearbyPharmacies();
  const { query, setQuery, results: searchResults, isLoading: isSearching, clear } = useSearch();
  const [filters, setFilters] = useState({ openNow: false, duty: false });
  const [sortBy, setSortBy] = useState<'distance' | 'name'>('distance');

  // Fetch nearby on mount or when location obtained
  useEffect(() => {
    if (location) {
      fetchNearby(location);
    }
  }, [location, fetchNearby]);

  const toggleFilter = (key: string) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };

  // Determine what to display
  const isSearchActive = query.trim().length > 0;
  const baseList = isSearchActive ? searchResults : nearbyPharmacies;

  const filteredList = baseList.filter((p) => {
    if (filters.openNow && p.isOpenNow !== true) return false;
    if (filters.duty && !p.isDuty) return false;
    return true;
  });

  const sortedList =
    sortBy === 'distance'
      ? sortByDistance(filteredList)
      : [...filteredList].sort((a, b) => a.name.localeCompare(b.name));

  const filterChips: FilterChip[] = [
    { key: 'openNow', label: t('list.filterOpenNow'), active: filters.openNow },
    { key: 'duty', label: t('list.filterDuty'), active: filters.duty },
  ];

  const isLoading = isLoadingNearby || isSearching;

  const renderItem = useCallback(
    ({ item }: { item: Pharmacy }) => (
      <PharmacyCard
        pharmacy={item}
        onPress={(p) => navigation.navigate('PharmacyDetail', { pharmacy: p })}
      />
    ),
    [navigation]
  );

  const keyExtractor = useCallback((item: Pharmacy) => item.id, []);

  const ListHeader = (
    <View style={styles.listHeader}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder={t('list.searchPlaceholder')}
        onClear={clear}
      />
      <View style={{ marginTop: Spacing['2'] }}>
        <FilterChips chips={filterChips} onToggle={toggleFilter} />
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {isLoading && sortedList.length === 0 ? (
        <View style={styles.inner}>
          {ListHeader}
          <PharmacyListSkeleton count={5} />
        </View>
      ) : (
        <FlatList
          data={sortedList}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={
            <EmptyState
              title={t('list.noResults')}
              message={t('list.noResultsHint')}
              actionLabel={location ? undefined : t('location.enableInSettings')}
              onAction={location ? undefined : requestPermission}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={isLoadingNearby}
              onRefresh={refresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  inner: {
    paddingHorizontal: Spacing['4'],
  },
  listContent: {
    paddingHorizontal: Spacing['4'],
    paddingBottom: Spacing['8'],
    flexGrow: 1,
  },
  listHeader: {
    paddingVertical: Spacing['3'],
    gap: 0,
  },
});

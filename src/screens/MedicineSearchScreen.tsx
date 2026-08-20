import React from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { Medicine } from '../types';
import { Colors, FontFamily, FontSize, Spacing } from '../theme';
import { SearchBar } from '../components/SearchBar';
import { MedicineCard } from '../components/MedicineCard';
import { PharmacyListSkeleton } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { useMedicineSearch } from '../hooks/useMedicineSearch';

export function MedicineSearchScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { query, setQuery, results, isLoading, error, clear } = useMedicineSearch();

  const handleMedicinePress = (medicine: Medicine) => {
    // Future: navigate to MedicineDetailScreen which shows nearby pharmacies with stock
    Alert.alert(
      medicine.name,
      [
        medicine.internationalName ? `DCI: ${medicine.internationalName}` : '',
        medicine.form ?? '',
        medicine.dosage ?? '',
        medicine.therapeuticClass ?? '',
        '',
        t('medicines.priceDisclaimer'),
      ]
        .filter(Boolean)
        .join('\n'),
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💊 {t('medicines.title')}</Text>
        <Text style={styles.priceDisclaimer}>{t('medicines.priceDisclaimer')}</Text>
      </View>

      <FlatList
        data={results}
        renderItem={({ item }) => (
          <MedicineCard medicine={item} onPress={handleMedicinePress} />
        )}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.searchContainer}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder={t('medicines.searchPlaceholder')}
              onClear={clear}
            />
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.inner}>
              <PharmacyListSkeleton count={4} />
            </View>
          ) : (
            <EmptyState
              title={t('medicines.noResults')}
              message={t('medicines.noResultsHint')}
            />
          )
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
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
    paddingHorizontal: Spacing['4'],
    paddingTop: Spacing['3'],
    paddingBottom: Spacing['1'],
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    marginBottom: Spacing['1'],
  },
  priceDisclaimer: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    lineHeight: 15,
    marginBottom: Spacing['2'],
  },
  searchContainer: {
    paddingVertical: Spacing['2'],
  },
  inner: {
    paddingHorizontal: Spacing['4'],
  },
  listContent: {
    paddingHorizontal: Spacing['4'],
    paddingBottom: Spacing['8'],
    flexGrow: 1,
  },
});

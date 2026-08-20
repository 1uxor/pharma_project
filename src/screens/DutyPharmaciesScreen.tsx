import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { DutySchedule } from '../types';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from '../theme';
import { DutyBadge } from '../components/DutyBadge';
import { EmptyState } from '../components/EmptyState';
import { PharmacyListSkeleton } from '../components/SkeletonLoader';
import { useDutyPharmacies } from '../hooks/useDutyPharmacies';
import { MOROCCAN_CITIES } from '../data/moroccan-cities';
import type { RootStackParamList } from '../navigation/types';

type DutyScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Props {
  navigation: DutyScreenNavigationProp;
}

function getDateString(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}

export function DutyPharmaciesScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { schedules, isLoading, error, hasVerifiedSource, fetch } = useDutyPharmacies();
  const [selectedCity, setSelectedCity] = useState(MOROCCAN_CITIES[0]);
  const [dateOffset, setDateOffset] = useState(0);  // 0 = today, 1 = tomorrow
  const [showCityPicker, setShowCityPicker] = useState(false);

  const currentDate = getDateString(dateOffset);

  useEffect(() => {
    fetch(selectedCity.name, currentDate);
  }, [selectedCity, currentDate, fetch]);

  const renderItem = ({ item }: { item: DutySchedule }) => (
    <View style={styles.dutyCard}>
      <DutyBadge schedule={item} expanded />
    </View>
  );

  const ListHeader = (
    <View>
      {/* Global community disclaimer (shown when no verified source) */}
      {!hasVerifiedSource && (
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerIcon}>ⓘ</Text>
          <Text style={styles.disclaimerText}>{t('duty.disclaimer')}</Text>
        </View>
      )}

      {/* Date tabs */}
      <View style={styles.dateTabs}>
        <TouchableOpacity
          style={[styles.dateTab, dateOffset === 0 && styles.dateTabActive]}
          onPress={() => setDateOffset(0)}
        >
          <Text style={[styles.dateTabText, dateOffset === 0 && styles.dateTabTextActive]}>
            {t('duty.tonight')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.dateTab, dateOffset === 1 && styles.dateTabActive]}
          onPress={() => setDateOffset(1)}
        >
          <Text style={[styles.dateTabText, dateOffset === 1 && styles.dateTabTextActive]}>
            {t('duty.tomorrow')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* City selector */}
      <TouchableOpacity
        style={styles.citySelector}
        onPress={() => setShowCityPicker(true)}
        accessibilityRole="button"
      >
        <Text style={styles.citySelectorLabel}>{t('duty.selectCity')}</Text>
        <Text style={styles.citySelectorValue}>{selectedCity.name}</Text>
        <Text style={styles.citySelectorChevron}>›</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Moon header */}
      <View style={styles.pageHeader}>
        <Text style={styles.pageHeaderIcon}>🌙</Text>
        <Text style={styles.pageHeaderTitle}>{t('duty.title')}</Text>
      </View>

      {isLoading ? (
        <View style={styles.inner}>
          {ListHeader}
          <PharmacyListSkeleton count={4} />
        </View>
      ) : (
        <FlatList
          data={schedules}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={ListHeader}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              title={t('duty.noDutyPharmacies')}
              message={t('duty.noDutyHint')}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* City picker modal */}
      <Modal
        visible={showCityPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCityPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setShowCityPicker(false)}
        />
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{t('duty.selectCity')}</Text>
          <ScrollView>
            {MOROCCAN_CITIES.map((city) => (
              <TouchableOpacity
                key={city.id}
                style={[
                  styles.cityOption,
                  selectedCity.id === city.id && styles.cityOptionSelected,
                ]}
                onPress={() => {
                  setSelectedCity(city);
                  setShowCityPicker(false);
                }}
              >
                <Text style={[
                  styles.cityOptionText,
                  selectedCity.id === city.id && styles.cityOptionTextSelected,
                ]}>
                  {city.name}
                </Text>
                <Text style={styles.cityOptionAr}>{city.nameAr}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing['4'],
    paddingTop: Spacing['3'],
    paddingBottom: Spacing['2'],
    gap: Spacing['2'],
  },
  pageHeaderIcon: {
    fontSize: 22,
  },
  pageHeaderTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
  },
  inner: {
    paddingHorizontal: Spacing['4'],
  },
  listContent: {
    paddingHorizontal: Spacing['4'],
    paddingBottom: Spacing['8'],
    flexGrow: 1,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FDE8DC',
    borderRadius: Radius.md,
    padding: Spacing['3'],
    marginBottom: Spacing['3'],
    gap: Spacing['2'],
    borderLeftWidth: 3,
    borderLeftColor: Colors.duty,
  },
  disclaimerIcon: {
    fontSize: FontSize.md,
    color: Colors.duty,
    marginTop: 1,
  },
  disclaimerText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  dateTabs: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.lg,
    padding: 3,
    marginBottom: Spacing['3'],
  },
  dateTab: {
    flex: 1,
    paddingVertical: Spacing['2'],
    alignItems: 'center',
    borderRadius: Radius.md,
  },
  dateTabActive: {
    backgroundColor: Colors.duty,
  },
  dateTabText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  dateTabTextActive: {
    color: Colors.surface,
  },
  citySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing['3'],
    marginBottom: Spacing['3'],
    ...Shadow.sm,
  },
  citySelectorLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginRight: Spacing['2'],
  },
  citySelectorValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    flex: 1,
  },
  citySelectorChevron: {
    fontSize: 20,
    color: Colors.textTertiary,
  },
  dutyCard: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 8,
    padding: Spacing['4'],
    marginBottom: Spacing['3'],
    ...Shadow.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.duty,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(27, 35, 32, 0.4)',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing['4'],
    paddingBottom: Spacing['8'],
    maxHeight: '75%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: Spacing['3'],
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing['3'],
    textAlign: 'center',
  },
  cityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing['3'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cityOptionSelected: {
    opacity: 1,
  },
  cityOptionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    flex: 1,
  },
  cityOptionTextSelected: {
    fontFamily: FontFamily.semiBold,
    color: Colors.duty,
  },
  cityOptionAr: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
});

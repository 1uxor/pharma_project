import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Linking,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from '../theme';
import { useApp } from '../context/AppContext';
import { CacheService } from '../services/CacheService';
import { saveLanguage, type SupportedLanguage } from '../localization';
import i18n from '../localization';

const APP_VERSION = '1.0.0';

export function SettingsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { state, setLanguage } = useApp();

  const handleLanguageChange = async (lang: SupportedLanguage) => {
    await saveLanguage(lang);
    i18n.changeLanguage(lang);
    setLanguage(lang);
    if (lang === 'ar' || state.language === 'ar') {
      Alert.alert(
        'Redémarrage requis',
        "Le changement de langue vers/depuis l'arabe nécessite de redémarrer l'application pour appliquer le mode RTL.",
        [{ text: 'OK' }]
      );
    }
  };

  const clearCache = async () => {
    await CacheService.clearAll();
    Alert.alert('Cache vidé', 'Le cache a été effacé avec succès.', [{ text: 'OK' }]);
  };

  const languages: { key: SupportedLanguage; label: string }[] = [
    { key: 'fr', label: t('settings.languageFr') },
    { key: 'ar', label: t('settings.languageAr') },
    { key: 'en', label: t('settings.languageEn') },
  ];

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.pageTitle}>{t('settings.title')}</Text>

      {/* Language */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.key}
            style={styles.row}
            onPress={() => handleLanguageChange(lang.key)}
          >
            <Text style={[
              styles.rowText,
              state.language === lang.key && styles.rowTextActive,
            ]}>
              {lang.label}
            </Text>
            {state.language === lang.key && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Privacy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.privacyTitle')}</Text>
        <Text style={styles.bodyText}>{t('settings.privacyBody')}</Text>
      </View>

      {/* Data sources */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.dataSources')}</Text>
        <Text style={styles.attributionLine}>{t('settings.osmAttribution')}</Text>
        <Text style={styles.attributionLine}>{t('settings.osmLicense')}</Text>
        <Text style={styles.attributionLine}>{t('settings.geoapifyAttribution')}</Text>
        <View style={styles.divider} />
        <Text style={styles.bodyText}>{t('settings.dataGaps')}</Text>
      </View>

      {/* Cache */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.row} onPress={clearCache}>
          <Text style={styles.rowText}>Vider le cache</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Report */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.row}
          onPress={() => Linking.openURL('https://github.com/pharmanear/pharmanear/issues')}
        >
          <Text style={styles.rowText}>{t('settings.reportBug')}</Text>
          <Text style={styles.chevron}>↗</Text>
        </TouchableOpacity>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.about')}</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>{t('settings.version')}</Text>
          <Text style={styles.rowValue}>{APP_VERSION}</Text>
        </View>
        <Text style={styles.bodyText}>
          PharmaNear utilise des données OpenStreetMap (© OpenStreetMap contributors, ODbL) pour localiser les pharmacies.
          Les données de médicaments proviennent du référentiel CNOPS (données indicatives, mise à jour 2021).
          Les données de garde proviennent de sources communautaires non officielles.
        </Text>
      </View>

      {/* Medical disclaimer */}
      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>
          PharmaNear est un service de localisation uniquement. Il ne fournit aucun conseil médical, dosage, ni prescription. Consultez toujours un pharmacien ou un médecin diplômé.
        </Text>
      </View>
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
  pageTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    marginBottom: Spacing['2'],
  },
  section: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 8,
    paddingHorizontal: Spacing['4'],
    paddingVertical: Spacing['3'],
    ...Shadow.sm,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing['2'],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing['3'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  rowTextActive: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  rowLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  rowValue: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textTertiary,
  },
  checkmark: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: Colors.primary,
  },
  chevron: {
    fontSize: 20,
    color: Colors.textTertiary,
  },
  bodyText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    paddingVertical: Spacing['2'],
  },
  attributionLine: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    paddingVertical: 3,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing['2'],
  },
  disclaimerBox: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing['4'],
    borderLeftWidth: 3,
    borderLeftColor: Colors.secondary,
  },
  disclaimerText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});

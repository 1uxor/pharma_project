import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import fr from './fr';
import ar from './ar';
import en from './en';

export type SupportedLanguage = 'fr' | 'ar' | 'en';

export const LANGUAGE_STORAGE_KEY = '@pharmanear/language';

export const resources = {
  fr: { translation: fr },
  ar: { translation: ar },
  en: { translation: en },
} as const;

export async function getSavedLanguage(): Promise<SupportedLanguage | null> {
  try {
    const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'fr' || saved === 'ar' || saved === 'en') return saved;
    return null;
  } catch {
    return null;
  }
}

export async function saveLanguage(lang: SupportedLanguage): Promise<void> {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function isRTL(lang: SupportedLanguage): boolean {
  return lang === 'ar';
}

/**
 * Initialize i18next. Call once at app startup before rendering.
 * Language defaults to 'fr' (Moroccan market default).
 */
export async function initI18n(initialLang?: SupportedLanguage): Promise<void> {
  const lang = initialLang ?? (await getSavedLanguage()) ?? 'fr';

  // Apply RTL layout for Arabic
  const rtl = isRTL(lang);
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    // Note: RTL change requires an app restart on native to fully take effect.
    // The app handles this by showing a "restart required" notice.
  }

  await i18n.use(initReactI18next).init({
    resources,
    lng: lang,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
    compatibilityJSON: 'v4',
  });
}

export default i18n;

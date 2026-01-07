import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import ar from './locales/ar.json';
import fr from './locales/fr.json';
import en from './locales/en.json';

const resources = {
  ar: { translation: ar },
  fr: { translation: fr },
  en: { translation: en },
};

// Detect user's preferred language
const getPreferredLanguage = (): string => {
  const locale = Localization.locale;

  if (locale.startsWith('ar')) return 'ar';
  if (locale.startsWith('fr')) return 'fr';
  return 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getPreferredLanguage(),
    fallbackLng: 'ar', // Default to Darija
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;

// Language names for display
export const languages = [
  { code: 'ar', name: 'الدارجة', nativeName: 'الدارجة المغربية', direction: 'rtl' },
  { code: 'fr', name: 'Français', nativeName: 'Français', direction: 'ltr' },
  { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr' },
];

export const isRTL = (lang: string): boolean => lang === 'ar';

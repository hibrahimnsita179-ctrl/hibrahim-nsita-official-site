import {createContext, useContext, useEffect, useState, type ReactNode} from 'react';
import type {Locale, LocalizedList, LocalizedText} from '../types/content';
import {getUiText} from './translations';

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: ReturnType<typeof getUiText>;
  pick: (item: LocalizedText) => string;
  pickList: (item: LocalizedList) => string[];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({children}: {children: ReactNode}) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('hibrahim_nsita_locale');
      if (saved === 'en' || saved === 'fr') {
        return saved;
      }
    }
    return 'fr';
  });

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('hibrahim_nsita_locale', nextLocale);
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value: LanguageContextValue = {
    locale,
    setLocale,
    t: getUiText(locale),
    pick: (item: LocalizedText) => item[locale],
    pickList: (item: LocalizedList) => item[locale],
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { isLanguage, type Language, LanguageContext } from '@/i18n/language';

const STORAGE_KEY = 'parking.language';

// Storage can be blocked, for example in a private window. The switch still works then, but
// the choice isn't remembered.
const readLanguage = (): Language => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isLanguage(stored) ? stored : 'en';
  } catch {
    return 'en';
  }
};

const writeLanguage = (language: Language) => {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // See readLanguage.
  }
};

interface LanguageProviderProps {
  children: ReactNode;
}

const LanguageProvider = ({ children }: LanguageProviderProps) => {
  const [language, setLanguage] = useState(readLanguage);

  useEffect(() => {
    // Screen readers choose their voice from this.
    document.documentElement.lang = language;
    writeLanguage(language);
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export default LanguageProvider;

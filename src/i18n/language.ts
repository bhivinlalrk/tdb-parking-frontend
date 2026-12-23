import { createContext, useContext } from 'react';
import { en, type Text } from '@/i18n/en';
import { ml } from '@/i18n/ml';

export const TEXTS = { en, ml } satisfies Record<string, Text>;

export type Language = keyof typeof TEXTS;

export const isLanguage = (value: string | null): value is Language =>
  value !== null && Object.hasOwn(TEXTS, value);

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const LanguageContext = createContext<LanguageState>({
  language: 'en', setLanguage: () => {}
});

export const useLanguage = () => useContext(LanguageContext);

/** The interface text in the chosen language. */
export const useText = (): Text => TEXTS[useLanguage().language];

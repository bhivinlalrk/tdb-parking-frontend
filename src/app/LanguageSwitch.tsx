import { type Language, useLanguage, useText } from '@/i18n/language';

// Each name is written in its own language, so that a reader of it can find it.
const NAMES: [Language, string][] = [['en', 'English'], ['ml', 'മലയാളം']];

const LanguageSwitch = () => {
  const text = useText();
  const { language, setLanguage } = useLanguage();

  return (
    <div role="group" aria-label={text.languageLabel} className="flex gap-1">
      {NAMES.map(([code, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          onClick={() => setLanguage(code)}
          className={`min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            code === language ? 'underline decoration-2 underline-offset-8' : 'hover:bg-white/15'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitch;

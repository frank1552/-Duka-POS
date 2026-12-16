import en from './en.js'; import sw from './sw.js'; import fr from './fr.js'; import es from './es.js'; import pt from './pt.js';
export const dictionaries = { en, sw, fr, es, pt };
export const LANGS = { en: 'English', sw: 'Kiswahili', fr: 'Français', es: 'Español', pt: 'Português' };
// Missing keys fall back to English, so a partial translation never breaks the UI.
export const makeT = lang => (key, vars = {}) => {
  let s = dictionaries[lang]?.[key] ?? en[key] ?? key;
  for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
  return s;
};

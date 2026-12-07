// The language hook for the localization scaffold: holds the active
// interface language (English, Arabic, French, Spanish, or German),
// persists it in localStorage, applies the html[lang] attribute, and
// exposes the translate helper.
import { useCallback, useEffect, useState } from "react";

import { Languages, Translate } from "@/Data/LanguageIndex";

// The localStorage key for the interface language.
const LanguageKey = "cv-modern-lang";

// The valid interface language codes.
const Codes = Languages.map((language) => language.Code);

// Export the language hook used by the app shell.
export function UseLanguage() {
  // Hold the active language code, persisted across visits.
  const [language, setLanguage] = useState(() => {
    const saved = window.localStorage.getItem(LanguageKey);
    if (Codes.includes(saved)) {
      return saved;
    }
    // First visit: welcome the visitor in their browser's language when
    // it is one of the interface languages (ar/fr/es/de); English is the
    // default otherwise.
    const browser = String(navigator.language || "").toLowerCase().slice(0, 2);
    return Codes.includes(browser) ? browser : "en";
  });

  // Apply the language attribute on every change.
  useEffect(() => {
    document.documentElement.setAttribute("lang", language);
    window.localStorage.setItem(LanguageKey, language);
  }, [language]);

  // Pick one language outright (the picker).
  const SetLanguage = useCallback((code) => {
    if (Codes.includes(code)) {
      setLanguage(code);
    }
  }, []);

  // Cycle through the languages (the top bar button's quick flip).
  const ToggleLanguage = useCallback(() => {
    setLanguage((current) => {
      const index = Codes.indexOf(current);
      return Codes[(index + 1) % Codes.length];
    });
  }, []);

  // Translate one label through the scaffold dictionary.
  const t = useCallback((label) => Translate(label, language), [language]);

  // Expose the language state and helpers.
  return { Language: language, t, SetLanguage, ToggleLanguage };
}

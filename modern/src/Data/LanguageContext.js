// The language context: exposes the localization helpers (t, Language,
// SetLanguage, ToggleLanguage) to any component without prop drilling.
// App creates the single instance via UseLanguage and wraps the shell;
// deep components read it with useLang(). Plain createElement (no JSX)
// keeps this a logic-only module outside the fast-refresh rule.
import { createContext, createElement, useContext } from "react";

import { UseLanguage } from "@/Hooks/UseLanguage";

// The context itself.
export const LanguageContext = createContext(null);

// The provider component (App renders it around the whole shell).
export function LanguageProvider({ children }) {
  const lang = UseLanguage();
  return createElement(LanguageContext.Provider, { value: lang }, children);
}

// The consumer hook. Falls back to pass-through English when rendered
// outside the provider (tests, isolated previews).
export function useLang() {
  const lang = useContext(LanguageContext);
  if (lang) {
    return lang;
  }
  return {
    Language: "en",
    SetLanguage: () => undefined,
    ToggleLanguage: () => undefined,
    t: (label) => label,
  };
}

// Theme token reader hook for chart colors.
//
// recharts needs concrete color values, so this hook reads the app's CSS
// design tokens at runtime and recomputes them whenever the theme (or the
// high-contrast mode) flips — charts stay on-palette in every mode.
import { useEffect, useState } from "react";

// Read the current token values from the document element.
function ReadTokens() {
  const style = getComputedStyle(document.documentElement);
  return {
    Accent: style.getPropertyValue("--mv-accent").trim() || "#3d5afe",
    Border: style.getPropertyValue("--mv-border").trim() || "#e2e8f0",
    Ink: style.getPropertyValue("--mv-ink").trim() || "#0f172a",
    Muted: style.getPropertyValue("--mv-muted").trim() || "#64748b",
    Primary: style.getPropertyValue("--mv-primary").trim() || "#0f766e",
  };
}

// Export the theme colors hook.
export function UseThemeColors() {
  // Hold the current token values.
  const [tokens, setTokens] = useState(ReadTokens);

  // Recompute whenever the theme attributes change.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setTokens(ReadTokens()));
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-contrast"] });
    return () => observer.disconnect();
  }, []);

  // Expose the token palette.
  return tokens;
}

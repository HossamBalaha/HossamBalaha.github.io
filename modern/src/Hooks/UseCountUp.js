// The count-up hook: animates a numeric stat from 0 to its value when it
// first scrolls into view. Respects the reduce-motion preference, and
// passes plain strings through untouched (non-numeric stats stay as-is).
import { useEffect, useRef, useState } from "react";

// Export the count-up hook used by the stat cards.
export function UseCountUp(value, options) {
  const config = options || {};
  const duration = config.Duration || 900;
  const [display, setDisplay] = useState(null);
  const ref = useRef(null);
  const started = useRef(false);

  // Pull the number out of the value ("3,141" -> 3141; "Top-1000" stays
  // untouched because the whole string must be numeric apart from the
  // separators and a trailing +).
  const raw = String(value !== null && value !== undefined ? value : "");
  const match = raw.replace(/,/g, "").match(/^(\d+)(\+?)$/);
  const target = match ? Number(match[1]) : null;

  useEffect(() => {
    // Nothing to animate.
    if (target === null || target === 0) {
      return undefined;
    }
    // Reduce motion: land on the final value instantly.
    const reduce = document.documentElement.getAttribute("data-motion") === "reduce"
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduce) {
      setDisplay(target);
      return undefined;
    }
    const element = ref.current;
    if (!element) {
      setDisplay(target);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const Step = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            // Ease-out cubic for a settle at the end.
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(target * eased));
            if (progress < 1) {
              window.requestAnimationFrame(Step);
            }
          };
          window.requestAnimationFrame(Step);
          observer.disconnect();
        }
      }
    }, { threshold: 0.4 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [duration, target]);

  // Non-numeric or zero: render the original string. Numeric: render the
  // count (or the final value once done) with the separators and suffix.
  if (target === null || target === 0) {
    return { Ref: ref, Text: raw };
  }
  const current = display === null ? 0 : display;
  return { Ref: ref, Text: current.toLocaleString("en-US") + (match[2] || "") };
}

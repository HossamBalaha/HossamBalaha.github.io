// Reveal-on-scroll wrapper for the modern CV app.
//
// A tiny scroll-reveal built on IntersectionObserver — no animation
// library needed. The hiding styles only apply when JavaScript is live
// (html gets the anim-ready class on app mount), so the build-time
// prerendered snapshot and no-JS visitors always see full content.
import { useEffect, useRef } from "react";

// Export the reveal wrapper component.
export default function Reveal({ children, className, delay }) {
  // Observe the wrapper node once it mounts.
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return undefined;
    }
    // Browsers without the observer (or reduced-motion users) show content.
    if (!("IntersectionObserver" in window)) {
      node.classList.add("reveal-in");
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.classList.add("reveal-in");
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Render the wrapper with its reveal class and optional delay.
  return (
    <div
        className={className ? className + " reveal" : "reveal"}
        ref={ref}
        style={delay ? { transitionDelay: delay + "ms" } : undefined}
    >
      {children}
    </div>
  );
}

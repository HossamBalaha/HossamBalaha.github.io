// Reading guide overlay for the modern CV app.
//
// Ports the classic view's accessibility reading guide: a horizontal
// highlight line that tracks the pointer, helping readers keep their place
// on dense CV pages. The hook toggles it through the preferences menu.
import { useEffect, useRef } from "react";

// Export the reading guide component.
export default function ReadingGuide({ Enabled }) {
  // Keep a ref to the guide element to move it without re-renders.
  const guideRef = useRef(null);

  // Track the pointer while the guide is enabled.
  useEffect(() => {
    if (!Enabled) {
      return undefined;
    }
    function OnMove(event) {
      const node = guideRef.current;
      if (node) {
        node.style.transform = "translateY(" + event.clientY + "px)";
      }
    }

    window.addEventListener("pointermove", OnMove, { passive: true });
    return () => window.removeEventListener("pointermove", OnMove);
  }, [Enabled]);

  // Render the guide line only while enabled.
  if (!Enabled) {
    return null;
  }
  return <div aria-hidden="true" className="reading-guide" ref={guideRef}/>;
}

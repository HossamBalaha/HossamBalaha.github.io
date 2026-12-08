// A body-scroll lock hook for modal overlays.
//
// While active, the page behind a modal can no longer scroll: the body
// is fixed in place with the scroll offset banked, then restored on
// release — the robust pattern that also holds on iOS Safari (where a
// plain overflow:hidden on body is ignored). Wheel and touch gestures
// over the modal chrome can no longer chain to the background page.
import { useEffect } from "react";

// Lock the background page scroll while Active is true.
export function UseScrollLock(Active) {
  useEffect(() => {
    // Do nothing while inactive.
    if (!Active) {
      return undefined;
    }
    // Bank the current scroll position and the body's inline styles.
    const scrollY = window.scrollY;
    const body = document.body;
    const previous = {
      Position: body.style.position,
      Top: body.style.top,
      Left: body.style.left,
      Right: body.style.right,
      Width: body.style.width,
      Overflow: body.style.overflow,
    };
    // Freeze the body at its visual position.
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = "-" + scrollY + "px";
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    // Restore everything exactly as it was on release.
    return () => {
      body.style.overflow = previous.Overflow;
      body.style.position = previous.Position;
      body.style.top = previous.Top;
      body.style.left = previous.Left;
      body.style.right = previous.Right;
      body.style.width = previous.Width;
      window.scrollTo(0, scrollY);
    };
  }, [Active]);
}

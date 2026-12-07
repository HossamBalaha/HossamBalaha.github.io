// Global keyboard shortcuts hook for the modern CV app.
//
// Ports the classic view's shortcuts so muscle memory carries over:
//   /  focus the search box          ?  show the shortcuts help
//   D  toggle dark mode              H  toggle high contrast
//   T  read the page aloud (TTS)     G  toggle dyslexia-friendly font
//   B  back to top                   + -  text size up / down
//   Ctrl/Cmd+K  open the command palette
// Shortcuts never fire while typing in a field (except Escape).
import { useEffect } from "react";

// Check whether the keyboard event targets a text entry control.
function IsTypingTarget(target) {
  const tag = target ? String(target.tagName || "").toLowerCase() : "";
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    Boolean(target && target.isContentEditable)
  );
}

// Jump to the previous/next section heading (h2/h3 with an id) relative
// to the current scroll position.
function JumpSection(direction) {
  const headings = Array.from(document.querySelectorAll(".app-content h2[id], .app-content h3[id]"));
  if (!headings.length) {
    return;
  }
  const from = window.scrollY + 80;
  let target = null;
  if (direction > 0) {
    target = headings.find((heading) => heading.offsetTop > from);
  } else {
    target = [...headings].reverse().find((heading) => heading.offsetTop < from - 40);
  }
  if (target) {
    window.scrollTo({ behavior: "smooth", top: target.offsetTop - 80 });
  }
}

// Export the shortcuts hook used by the app shell.
export function UseKeyboardShortcuts(Handlers) {
  // Bind one keydown listener for the whole app.
  useEffect(() => {
    function OnKeyDown(event) {
      // Number keys 1-9: jump straight to the pinned routes (the
      // sidebar order).
      if (/^[1-9]$/.test(event.key)) {
        const routes = ["/", "/publications", "/projects", "/analytics", "/rankings", "/certifications", "/awards", "/experience", "/export"];
        const target = routes[Number(event.key) - 1];
        if (target && window.location.hash !== "#" + target) {
          window.location.hash = "#" + target;
        }
        return;
      }

      // Alt+ArrowDown/Up: jump to the next/previous section (works
      // everywhere, even while typing).
      if (event.altKey && event.key === "ArrowDown") {
        event.preventDefault();
        JumpSection(1);
        return;
      }
      if (event.altKey && event.key === "ArrowUp") {
        event.preventDefault();
        JumpSection(-1);
        return;
      }

      // The palette opens with Ctrl/Cmd+K even while typing.
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        Handlers.Palette();
        return;
      }
      // Skip every other shortcut while the visitor is typing.
      if (IsTypingTarget(event.target)) {
        return;
      }

      // Z: zen reading mode (hides the app chrome for pure reading).
      if (event.key === "z" || event.key === "Z") {
        window.dispatchEvent(new CustomEvent("cv-toggle-zen"));
        return;
      }

      // j/k: power-user line scrolling (vim-style, five lines per press).
      if (event.key === "j") {
        window.scrollBy({ behavior: "smooth", top: 120 });
        return;
      }
      if (event.key === "k") {
        window.scrollBy({ behavior: "smooth", top: -120 });
        return;
      }

      const key = event.key;
      if (key === "/") {
        event.preventDefault();
        Handlers.FocusSearch();
      } else if (key === "?") {
        Handlers.Shortcuts();
      } else if (key === "d" || key === "D") {
        Handlers.Dark();
      } else if (key === "h" || key === "H") {
        Handlers.Contrast();
      } else if (key === "g" || key === "G") {
        Handlers.Dyslexia();
      } else if (key === "t" || key === "T") {
        Handlers.Speak();
      } else if (key === "b" || key === "B") {
        Handlers.Top();
      } else if (key === "+" || key === "=") {
        Handlers.Font(1);
      } else if (key === "-" || key === "_") {
        Handlers.Font(-1);
      }
    }

    // React to the focus-search event from anywhere in the tree.
    window.addEventListener("keydown", OnKeyDown);
    return () => window.removeEventListener("keydown", OnKeyDown);
  }, [Handlers]);
}

// Read-aloud (text-to-speech) hook for the modern CV app.
//
// Ports the classic view's read-aloud tool on top of the Web Speech API:
// one toggle reads the current page's main content, and the same toggle
// stops playback. Speech stops automatically when the route changes so a
// page never keeps talking after the visitor navigates away.
import { useCallback, useEffect, useRef, useState } from "react";

// Export the speech hook used by the a11y menu and the keyboard shortcut.
export function UseSpeech() {
  // Hold whether speech is currently playing.
  const [speaking, setSpeaking] = useState(false);
  // Hold whether the browser supports the Web Speech API.
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  // Track the utterance stop callback for cancellation.
  const stopRef = useRef(null);

  // Stop speaking (used by the toggle, on unmount, and on route change).
  const Stop = useCallback(() => {
    if (!supported) {
      return;
    }
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  // Read the main content of the current page aloud.
  const Speak = useCallback(() => {
    if (!supported) {
      return "unsupported";
    }
    const main = document.querySelector(".app-main");
    if (!main) {
      return "unsupported";
    }
    // Stop any in-flight speech before starting a new read.
    window.speechSynthesis.cancel();
    const text = (main.innerText || "").replace(/\s+/g, " ").trim().slice(0, 32000);
    if (!text) {
      return "empty";
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.lang = "en-US";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    stopRef.current = Stop;
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    return "ok";
  }, [Stop, supported]);

  // Toggle between reading and stopping.
  const ToggleSpeak = useCallback(() => {
    if (speaking) {
      Stop();
      return "stopped";
    }
    return Speak();
  }, [Speak, speaking, Stop]);

  // Stop talking on unmount.
  useEffect(() => () => stopRef.current && stopRef.current(), []);

  // Expose the speech state and controls.
  return { Speaking: speaking, Stop, Speak, Supported: supported, ToggleSpeak };
}

/**
 * Shared typewriter SFX element + unlock.
 * Browsers block unmuted autoplay until a user gesture. We prime (muted play)
 * on the first click/tap anywhere in the app — including the home → room link —
 * so the President section can play audible sound on scroll-in without another click.
 */

export const TYPEWRITER_SOUND_SRC =
  "/sound/WhatsApp%20Audio%202026-08-04%20at%2010.29.58%20AM.mp3.mpeg";

export const TYPEWRITER_VOLUME = 0.7;

let audio = null;
let unlocked = false;
let unlockPromise = null;

export function getTypewriterAudio() {
  if (typeof window === "undefined") return null;
  if (!audio) {
    audio = new Audio(TYPEWRITER_SOUND_SRC);
    audio.preload = "auto";
    audio.setAttribute("playsinline", "true");
    audio.playsInline = true;
  }
  return audio;
}

export function isTypewriterAudioUnlocked() {
  return unlocked;
}

/** Mute-prime so later unmuted play() is allowed without a fresh gesture. */
export function unlockTypewriterAudio() {
  if (unlocked) return Promise.resolve(true);
  if (unlockPromise) return unlockPromise;

  const el = getTypewriterAudio();
  if (!el) return Promise.resolve(false);

  unlockPromise = (async () => {
    try {
      el.muted = true;
      el.volume = 0;
      try {
        el.currentTime = 0;
      } catch {
        /* ignore */
      }
      await el.play();
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
        /* ignore */
      }
      el.muted = false;
      el.volume = TYPEWRITER_VOLUME;
      unlocked = true;
      return true;
    } catch {
      unlockPromise = null;
      return false;
    }
  })();

  return unlockPromise;
}

/** Install one-time gesture listeners (call from App). */
export function installTypewriterAudioUnlock() {
  if (typeof window === "undefined") return () => {};

  const events = ["pointerdown", "touchstart", "keydown", "click"];

  const onGesture = () => {
    void unlockTypewriterAudio().then((ok) => {
      if (ok) cleanup();
    });
  };

  const cleanup = () => {
    events.forEach((eventName) => {
      window.removeEventListener(eventName, onGesture, true);
    });
  };

  events.forEach((eventName) => {
    window.addEventListener(eventName, onGesture, true);
  });

  return cleanup;
}

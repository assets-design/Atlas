import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import LandingPage from "./components/landing/LandingPage.jsx";
import MagicianPage from "./components/magician/MagicianPage.jsx";
import MansionPage from "./components/mansion/MansionPage.jsx";
import PresidentPage from "./components/president/PresidentPage.jsx";
import ScrollFadeUp from "./components/ScrollFadeUp.jsx";
import { installTypewriterAudioUnlock } from "./lib/typewriterAudio.js";

/** Always land on the hero (top) when changing routes or refreshing. */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    const jumpTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    jumpTop();
    // Re-assert after layout/menu close so browser restore can't stick mid-page
    const id = window.requestAnimationFrame(jumpTop);
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}

function App() {
  // Prime typewriter SFX on first click/tap anywhere (e.g. home → room link)
  // so President section can play sound on scroll without a second click.
  useEffect(() => installTypewriterAudioUnlock(), []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <ScrollFadeUp />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/president-room" element={<PresidentPage />} />
        <Route path="/magician-room" element={<MagicianPage />} />
        <Route path="/the-mansion" element={<MansionPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

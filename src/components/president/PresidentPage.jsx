import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import RoomsMenu from "../RoomsMenu.jsx";
import FloatingContactCta from "../FloatingContactCta.jsx";
import FluidGlass from "../FluidGlass.jsx";
import InvestigationMagnifier from "./InvestigationMagnifier";
import {
  TYPEWRITER_VOLUME,
  getTypewriterAudio,
  isTypewriterAudioUnlocked,
  unlockTypewriterAudio,
} from "../../lib/typewriterAudio.js";

const BOOK_URL = "https://app.theories.consulting/book";

/** Desktop glass lens — 30% smaller than original 75px Figma disc. */
const PRESIDENT_CURSOR_PX = Math.round(75 * 0.7); // 53

/** Desktop-only circular mirror glass that follows the mouse. */
function PresidentGlassCursor() {
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (!desktop) return null;

  return (
    <FluidGlass
      mode="lens"
      className="z-[9998]"
      lensProps={{
        sizePx: PRESIDENT_CURSOR_PX,
        scale: 0.2,
        ior: 1,
        thickness: 3,
        chromaticAberration: 0,
        anisotropy: 0,
      }}
    />
  );
}

const MISSION_PARAMS = [
  { value: "60 Minutes", label: "Duration" },
  { value: "Medium to Hard", label: "Difficulty" },
  { value: "2–6 Agents", label: "Team Size" },
  { value: "14+ Recommended", label: "Age" },
];

const PRICING = [
  { price: "Rs 2,000", label: "1–2 Agents", featured: false },
  { price: "Rs 3,500", label: "3–4 Agents (Most Popular)", featured: true },
  { price: "Rs 5,500", label: "5–6 Agents", featured: false },
];

const TYPEWRITER_MESSAGE = `If you’re reading this, they’ve already replaced me.
Trust the details they overlooked.
Nothing in that office is there by accident.
Follow the clues.
Finish what I couldn’t.`;

function CtaButton({ className = "" }) {
  return (
    <div className={`relative z-50 inline-flex items-center ${className}`}>
      <a
        href={BOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-cta
        className="group relative flex h-[clamp(44px,3.438vw,66px)] w-[clamp(240px,18.75vw,360px)] max-[1023px]:w-[min(100%,320px)] items-center justify-center overflow-visible rounded-[50px] border border-president-yellow bg-president-yellow px-[clamp(32px,2.5vw,48px)] font-jmh-typewriter text-[clamp(15px,1.146vw,22px)] text-black transition-colors duration-300 hover:border-white hover:bg-transparent hover:text-white"
      >
        <img
          src="/images/president/quill-cta.png"
          alt=""
          className="pointer-events-none absolute top-1/2 left-[calc(clamp(30px,2.344vw,45px)-5px)] z-20 -mt-[15px] h-[clamp(80px,6.253vw,120px)] w-[clamp(80px,6.253vw,120px)] -translate-x-1/2 -translate-y-[62%] rotate-[-6deg] object-contain transition-all duration-300 group-hover:left-[calc(100%-clamp(34px,2.656vw,51px)+10px)] group-hover:-translate-y-[58%] group-hover:rotate-[3deg]"
        />
        <span className="relative z-10 translate-y-px text-center transition-transform duration-300 group-hover:-translate-x-[clamp(14px,1.1vw,22px)]">
          You've been assigned.
        </span>
      </a>
    </div>
  );
}

const TYPEWRITER_CHAR_MS = 42;
const TYPEWRITER_NEWLINE_MS = 140;
const TYPEWRITER_LOOP_PAUSE_MS = 900;

/** Wall-clock time to type the full message once (ms). */
const TYPEWRITER_DURATION_MS = [...TYPEWRITER_MESSAGE].reduce(
  (sum, ch) => sum + (ch === "\n" ? TYPEWRITER_NEWLINE_MS : TYPEWRITER_CHAR_MS),
  0,
);

function stopTypewriterAudio(audio) {
  if (!audio) return;
  audio.pause();
}

function syncAudioToTyping(audio) {
  if (!audio) return;
  audio.muted = false;
  audio.loop = false; // one pass per typing run — no early restart
  audio.volume = TYPEWRITER_VOLUME;
  const typingSec = TYPEWRITER_DURATION_MS / 1000;
  const dur = audio.duration;
  if (Number.isFinite(dur) && dur > 0.05 && typingSec > 0) {
    // Stretch/compress so the clip ends when typing ends
    audio.playbackRate = Math.min(1.5, Math.max(0.6, dur / typingSec));
  } else {
    audio.playbackRate = 1;
  }
}

function playTypewriterAudio(audio, { restart = true } = {}) {
  if (!audio) return Promise.resolve(false);

  const start = () => {
    syncAudioToTyping(audio);
    if (restart) {
      try {
        audio.currentTime = 0;
      } catch {
        /* ignore */
      }
    }
    return audio
      .play()
      .then(() => true)
      .catch(() => false);
  };

  // Duration may be missing until metadata loads
  if (!Number.isFinite(audio.duration) || audio.duration === 0) {
    return new Promise((resolve) => {
      const onReady = () => {
        audio.removeEventListener("loadedmetadata", onReady);
        resolve(start());
      };
      audio.addEventListener("loadedmetadata", onReady);
      try {
        audio.load();
      } catch {
        /* ignore */
      }
      // Fallback if metadata already cached / never fires
      window.setTimeout(() => {
        audio.removeEventListener("loadedmetadata", onReady);
        resolve(start());
      }, 400);
    });
  }

  return start();
}

function SecretMessageSection() {
  const sectionRef = useRef(null);
  const isVisibleRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [audioReady, setAudioReady] = useState(() => isTypewriterAudioUnlocked());

  isVisibleRef.current = isVisible;

  // Bind shared singleton (primed on home click via App). Keep trying unlock on page gestures.
  useEffect(() => {
    getTypewriterAudio();
    if (isTypewriterAudioUnlocked()) setAudioReady(true);

    const events = ["pointerdown", "touchstart", "keydown", "click"];
    const onGesture = () => {
      void unlockTypewriterAudio().then((ok) => {
        if (!ok) return;
        setAudioReady(true);
        if (isVisibleRef.current && !reducedMotionRef.current) {
          void playTypewriterAudio(getTypewriterAudio(), { restart: true });
        }
        cleanup();
      });
    };
    const cleanup = () => {
      events.forEach((eventName) => {
        window.removeEventListener(eventName, onGesture, true);
      });
    };
    if (!isTypewriterAudioUnlocked()) {
      events.forEach((eventName) => {
        window.addEventListener(eventName, onGesture, true);
      });
    }
    return cleanup;
  }, []);

  // Enter viewport → type + try sound; exit → stop sound.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mediaQuery.matches;

    if (mediaQuery.matches) {
      setIsVisible(true);
      setRevealedCount(TYPEWRITER_MESSAGE.length);
      return;
    }

    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        setIsVisible(inView);
        if (inView) {
          void unlockTypewriterAudio().then(() => {
            void playTypewriterAudio(getTypewriterAudio(), { restart: true }).then(
              (ok) => {
                if (ok) setAudioReady(true);
              },
            );
          });
        } else {
          stopTypewriterAudio(getTypewriterAudio());
        }
      },
      { threshold: [0, 0.2, 0.35, 0.5] },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      stopTypewriterAudio(getTypewriterAudio());
    };
  }, []);

  // Type while in view; keep SFX playing for the whole typing pass.
  useEffect(() => {
    if (reducedMotionRef.current) return;

    const audio = getTypewriterAudio();

    if (!isVisible) {
      stopTypewriterAudio(audio);
      return;
    }

    const atEnd = revealedCount >= TYPEWRITER_MESSAGE.length;

    if (atEnd) {
      stopTypewriterAudio(audio);
    } else if (audio && (audio.paused || audio.muted)) {
      void playTypewriterAudio(audio, { restart: audio.paused });
    }

    const delay = atEnd
      ? TYPEWRITER_LOOP_PAUSE_MS
      : TYPEWRITER_MESSAGE[revealedCount] === "\n"
        ? TYPEWRITER_NEWLINE_MS
        : TYPEWRITER_CHAR_MS;

    const timeout = window.setTimeout(() => {
      setRevealedCount((current) =>
        current >= TYPEWRITER_MESSAGE.length ? 0 : current + 1,
      );
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [isVisible, revealedCount, audioReady]);

  const typedText = TYPEWRITER_MESSAGE.slice(0, revealedCount);

  return (
    <section
      ref={sectionRef}
      className="relative bg-black px-[30px] py-[clamp(32px,6vw,75px)] min-[1024px]:px-[clamp(80px,6.25vw,120px)] min-[1024px]:py-[clamp(50px,3.906vw,75px)]"
      aria-label="Secret note"
    >
      {/* Relative shell: invisible full message locks height so content below never shifts */}
      <div className="relative mx-auto max-w-[368px] text-center font-jmh-typewriter text-[12px] leading-[1.9] text-white min-[768px]:mx-0 min-[768px]:text-left min-[768px]:max-w-[520px] min-[768px]:text-[14px] min-[1024px]:max-w-[clamp(720px,56vw,1075px)] min-[1024px]:text-[clamp(17px,1.302vw,25px)]">
        <p
          aria-hidden="true"
          className="invisible whitespace-pre-line select-none"
        >
          {TYPEWRITER_MESSAGE}
        </p>
        <p className="absolute inset-0 whitespace-pre-line">
          {typedText}
          {isVisible && !reducedMotionRef.current ? (
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-president-yellow animate-pulse"
            />
          ) : null}
        </p>
      </div>
    </section>
  );
}

export default function PresidentPage() {
  return (
    <>
      <PresidentGlassCursor />
      <main
        data-president-page
        className="relative w-full overflow-x-hidden bg-black text-white"
      >
      {/* ── Header ── */}
      <header className="fixed left-0 top-0 z-50 flex w-full items-center justify-between bg-transparent px-[30px] pt-[15px] pb-[15px] min-[1024px]:px-[clamp(80px,6.25vw,120px)] min-[1024px]:pt-[clamp(20px,1.563vw,30px)] min-[1024px]:pb-[clamp(20px,1.563vw,30px)]">
        <Link to="/">
          <img
            src="/images/landing/logo-cropped.png"
            alt="Mystery Room"
            className="h-[34px] w-[132px] object-contain min-[1024px]:h-[clamp(38px,2.969vw,57px)] min-[1024px]:w-[clamp(147px,11.458vw,220px)]"
          />
        </Link>
        <div className="relative z-10 ml-auto flex items-center gap-[10px] min-[768px]:gap-[14px] min-[1024px]:gap-[clamp(12px,1.04vw,20px)]">
          <a
            href={BOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-cta
            className="hidden h-[clamp(44px,3.438vw,66px)] w-[clamp(240px,18.75vw,360px)] items-center justify-center rounded-[50px] border border-president-yellow bg-president-yellow font-jmh-typewriter text-[clamp(15px,1.146vw,22px)] text-black transition-opacity hover:opacity-90 min-[1024px]:flex"
          >
            You've been assigned.
          </a>
          <RoomsMenu />
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative mb-[40px] h-[clamp(391px,91.36vw,520px)] w-full overflow-hidden min-[1024px]:mb-[60px] min-[1024px]:h-[clamp(560px,52.083vw,1000px)]">
        <img
          src="/images/president/hero-office.png"
          alt="President's office"
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <div className="absolute inset-0 bg-black/40" />

        <p className="absolute left-[30px] top-[37%] font-fira-extra-condensed text-[34px] font-normal leading-none text-white min-[768px]:left-[clamp(30px,5vw,60px)] min-[768px]:text-[clamp(34px,4vw,48px)] min-[1024px]:left-[clamp(80px,6.25vw,120px)] min-[1024px]:top-[30%] min-[1024px]:text-[clamp(63px,4.896vw,94px)]">
          The
        </p>

        <p className="absolute left-1/2 top-[47%] -translate-x-1/2 font-fira-extra-condensed text-[84px] font-semibold leading-none text-white min-[768px]:text-[clamp(84px,14vw,160px)] min-[1024px]:top-[34%] min-[1024px]:text-[clamp(200px,26.042vw,500px)]">
          Imposter
        </p>

        <p className="absolute right-[30px] top-[73%] font-fira-extra-condensed text-[34px] font-normal leading-none text-white min-[768px]:right-[clamp(30px,5vw,60px)] min-[768px]:text-[clamp(34px,4vw,48px)] min-[1024px]:bottom-[20px] min-[1024px]:right-[clamp(80px,6.25vw,120px)] min-[1024px]:top-auto min-[1024px]:text-[clamp(63px,4.896vw,94px)]">
          Protocol
        </p>

        <p className="absolute left-1/2 top-[85%] z-10 w-[min(90%,297px)] -translate-x-1/2 text-center font-jmh-typewriter text-[12px] leading-normal text-white min-[768px]:left-[30px] min-[768px]:translate-x-0 min-[768px]:text-left min-[768px]:w-[min(90%,400px)] min-[768px]:text-[14px] min-[1024px]:left-1/2 min-[1024px]:top-[38%] min-[1024px]:w-auto min-[1024px]:-translate-x-1/2 min-[1024px]:-mt-[80px] min-[1024px]:whitespace-nowrap min-[1024px]:text-center min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
          Something is wrong inside the President's office. Find the truth before it's erased.
        </p>
      </section>

      {/* ── Inside the Investigation (first block — photo + story) ── */}
      <section className="relative bg-black px-[30px] py-[clamp(40px,8vw,90px)] min-[1024px]:px-[clamp(80px,6.25vw,120px)] min-[1024px]:py-[clamp(93px,7.292vw,141px)]">
        <div className="flex flex-col gap-[clamp(24px,3.125vw,60px)] min-[1024px]:flex-row min-[1024px]:items-start min-[1024px]:gap-[clamp(60px,4.688vw,90px)] min-[1024px]:pr-[10%]">
          <div className="min-[1024px]:w-1/2">
            <h2 className="text-center font-fira-extra-condensed text-[44px] font-bold leading-none text-white min-[768px]:text-left min-[768px]:text-[clamp(44px,5.5vw,72px)] min-[1024px]:text-[clamp(83px,6.458vw,124px)]">
              Inside the<br />Investigation
            </h2>
          </div>
          <div className="w-full min-[1024px]:w-1/2">
            <img
              src="/images/president/investigation-photo.png"
              alt="Inside the President's office investigation"
              className="mx-auto h-[246px] w-full max-w-[368px] object-cover min-[768px]:mx-0 min-[768px]:h-[clamp(246px,40vw,360px)] min-[768px]:max-w-[520px] min-[1024px]:h-[clamp(328px,25.625vw,492px)] min-[1024px]:w-[clamp(492px,38.438vw,738px)] min-[1024px]:max-w-none"
            />
          </div>
        </div>

        <div className="mt-[clamp(32px,3.125vw,60px)] flex flex-col gap-[clamp(24px,3.125vw,60px)] min-[1024px]:flex-row min-[1024px]:items-start">
          <div className="mx-auto ml-0 max-w-[368px] space-y-[1.2em] text-center font-jmh-typewriter text-[12px] leading-normal text-white min-[768px]:mx-0 min-[768px]:text-left min-[768px]:max-w-[520px] min-[768px]:text-[14px] min-[1024px]:ml-[300px] min-[1024px]:max-w-none min-[1024px]:w-[100%] min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
            <p>Something isn't right.</p>
            <p>
              Late last night, the President's Chief of Staff flagged inconsistencies—subtle at first,
              but impossible to ignore. Records didn't match. Movements couldn't be explained. Decisions
              didn't feel like his own.
            </p>
            <p>No one else questioned it. Or no one else was allowed to.</p>
            <p>You've been granted restricted access under their authority.</p>
            <p>
              Inside the President's office, everything appears normal… but the deeper you look, the
              more the details begin to fall apart.
            </p>
            <p>Clues have been left behind—subtle, deliberate, and hidden in plain sight.</p>
          </div>
          <div className="flex -mt-[200px] items-end justify-end min-[768px]:mt-0 min-[1024px]:w-[40%] min-[1024px]:-mt-[80px]">
            <img
              src="/images/president/ink-quill.png"
              alt="Ink and quill"
              className="-ml-[100px] h-[178px] w-[87px] object-contain min-[768px]:ml-0 min-[1024px]:h-[clamp(287px,22.448vw,431px)] min-[1024px]:w-[clamp(140px,10.938vw,210px)]"
            />
          </div>
        </div>

        <div className="mt-[clamp(40px,3.125vw,60px)] hidden min-[1024px]:block">
          <CtaButton className="ml-[300px] mt-[25px]" />
        </div>
      </section>

      {/* ── Inside the Investigation (draggable Figma magnifier) ── */}
      <InvestigationMagnifier />

      {/* ── Mission Parameters ── */}
      <section className="relative bg-black px-[30px] py-[clamp(40px,8vw,90px)] min-[1024px]:px-[clamp(80px,6.25vw,120px)] min-[1024px]:py-[clamp(80px,6.25vw,120px)]">
        <h2 className="mb-[clamp(24px,4vw,90px)] text-center font-fira-extra-condensed text-[44px] font-bold leading-none text-white min-[768px]:text-left min-[768px]:text-[clamp(44px,5.5vw,72px)] min-[1024px]:mb-[clamp(60px,4.688vw,90px)] min-[1024px]:text-[clamp(83px,6.458vw,124px)]">
          Mission Parameters
        </h2>
        <div className="mx-auto grid max-w-[368px] grid-cols-2 gap-[12px] min-[768px]:max-w-[520px] min-[768px]:gap-[16px] min-[1024px]:mx-0 min-[1024px]:max-w-none min-[1024px]:grid-cols-4 min-[1024px]:gap-[clamp(20px,1.563vw,30px)]">
          {MISSION_PARAMS.map((p, i) => (
            <div
              key={i}
              className="flex h-[112px] flex-col items-center justify-center border-4 border-president-yellow min-[1024px]:h-[clamp(134px,10.469vw,201px)] min-[1024px]:border-[clamp(3px,0.26vw,5px)]"
            >
              <p className="text-center font-fira-extra-condensed text-[18px] font-bold text-white min-[1024px]:text-[clamp(21px,1.667vw,32px)]">
                {p.value}
              </p>
              <p className="mt-[8px] font-jmh-typewriter text-[14px] text-white min-[1024px]:mt-[clamp(8px,0.625vw,12px)] min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
                {p.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <SecretMessageSection />

      {/* ── Assemble Your Team (Pricing) ── */}
      <section className="relative bg-black px-[30px] py-[clamp(40px,6vw,75px)] min-[1024px]:px-[clamp(80px,6.25vw,120px)] min-[1024px]:py-[clamp(50px,3.906vw,75px)]">
        <h2 className="mb-[clamp(24px,4vw,90px)] text-center font-fira-extra-condensed text-[44px] font-bold leading-none text-white min-[768px]:text-left min-[768px]:text-[clamp(44px,5.5vw,72px)] min-[1024px]:mb-[clamp(60px,4.688vw,90px)] min-[1024px]:text-[clamp(83px,6.458vw,124px)]">
          Assemble Your Team
        </h2>
        <div className="mx-auto flex max-w-[368px] flex-col items-center gap-[30px] min-[768px]:max-w-[480px] min-[1024px]:mx-0 min-[1024px]:max-w-none min-[1024px]:flex-row min-[1024px]:items-end min-[1024px]:justify-center min-[1024px]:gap-[clamp(20px,1.563vw,30px)]">
          {PRICING.map((tier, i) => (
            <a
              key={i}
              href={BOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Book ${tier.price} — ${tier.label}`}
              className={`flex w-full flex-col no-underline max-[1023px]:cursor-pointer min-[1024px]:pointer-events-none min-[1024px]:w-[clamp(321px,25.104vw,482px)] ${tier.featured ? "min-[1024px]:-mt-[clamp(53px,4.167vw,80px)]" : ""}`}
            >
              <div className="flex h-[142px] flex-col items-center justify-center border-[5px] border-president-yellow p-[20px] min-[1024px]:h-[clamp(169px,13.229vw,254px)] min-[1024px]:flex-1 min-[1024px]:border-[clamp(3px,0.26vw,5px)] min-[1024px]:p-[clamp(20px,1.563vw,30px)]">
                <p className="font-fira-extra-condensed text-[24px] font-bold text-white min-[1024px]:text-[clamp(43px,3.333vw,64px)]">
                  {tier.price}
                </p>
              </div>
              <div className="flex h-[42px] items-center justify-center border-[5px] border-president-yellow bg-president-yellow min-[1024px]:h-[clamp(59px,4.635vw,89px)] min-[1024px]:border-[clamp(3px,0.26vw,5px)]">
                <p className="font-jmh-typewriter text-[14px] text-black min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
                  {tier.label}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="relative flex flex-col items-center bg-black px-[24px] py-[clamp(40px,6vw,90px)] min-[1024px]:px-0 min-[1024px]:py-[clamp(60px,4.688vw,90px)]">
        <div className="relative mx-auto w-full max-w-[380px] min-[1024px]:w-fit min-[1024px]:max-w-none">
          <img
            src="/images/president/gold-frame.png"
            alt=""
            className="block h-[225px] w-full object-contain min-[1024px]:h-[clamp(409px,31.927vw,613px)] min-[1024px]:w-[clamp(689px,53.802vw,1033px)]"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-[24px] min-[1024px]:px-[clamp(48px,3.75vw,72px)]">
            <h2 className="max-w-[222px] text-center font-fira-extra-condensed text-[44px] font-bold leading-tight text-white min-[1024px]:max-w-none min-[1024px]:text-[clamp(56px,4.375vw,84px)]">
              You've been<br className="min-[1024px]:hidden" /> assigned.
            </h2>
            <p className="mt-[12px] max-w-[296px] text-center font-jmh-typewriter text-[12px] leading-normal text-white min-[1024px]:mt-[clamp(12px,0.938vw,18px)] min-[1024px]:max-w-[clamp(414px,32.344vw,621px)] min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
              The truth won't stay hidden for long. Step inside and begin your investigation.
            </p>
            <div className="mt-[clamp(20px,1.563vw,30px)] hidden min-[1024px]:block">
              <CtaButton className="mt-[30px]" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="flex flex-col items-center justify-between gap-2 bg-black px-[30px] pb-[clamp(32px,5vw,60px)] pt-[clamp(16px,2vw,30px)] text-center min-[768px]:items-start min-[768px]:text-left min-[1024px]:flex-row min-[1024px]:items-center min-[1024px]:gap-0 min-[1024px]:px-[clamp(80px,6.25vw,120px)] min-[1024px]:pb-[clamp(40px,3.125vw,60px)] min-[1024px]:pt-[clamp(20px,1.563vw,30px)]">
        <p className="font-jmh-typewriter text-[14px] text-white min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
          Mystery Room — All rights reserved © 2026
        </p>
        <p className="font-jmh-typewriter text-[14px] text-white min-[1024px]:mt-0 min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
          Designed and Developed by{" "}
          <a
            href="https://theories.consulting/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-inherit no-underline underline-offset-2 transition-opacity hover:underline hover:opacity-90"
          >
            Theories consulting
          </a>
        </p>
      </footer>
      <FloatingContactCta />
      </main>
    </>
  );
}

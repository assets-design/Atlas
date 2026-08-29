import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import RoomsMenu from "../RoomsMenu.jsx";
import FloatingContactCta from "../FloatingContactCta.jsx";

/* Vite-bundled assets — avoids stale SPA servers returning index.html for /images/... */
import heroDoor from "../../assets/mansion/hero-door.png";
import briefingBook from "../../assets/mansion/briefing-book.png";
import podiumColumn from "../../assets/mansion/podium-column.png";
import featureIcon1 from "../../assets/mansion/feature-icon-1.png";
import featureIcon2 from "../../assets/mansion/feature-icon-2.png";
import featureIcon3 from "../../assets/mansion/feature-icon-3.png";
import featureIcon4 from "../../assets/mansion/feature-icon-4.png";
import missionTablet from "../../assets/mansion/mission-tablet.png";
import parchment from "../../assets/mansion/parchment.png";
import candles from "../../assets/mansion/candles.png";
import candlesLit from "../../assets/mansion/candles-1.png";
import fog from "../../assets/mansion/fog.png";
import smoke from "../../assets/mansion/smoke.png";
import ctaCandleIcon from "../../assets/mansion/cta-candle-icon.png";
import ctaCandleIconLit from "../../assets/mansion/cta-candle-icon-1.png";

const BOOK_URL = "https://app.theories.consulting/book";

const FEATURES = [
  {
    icon: featureIcon1,
    key: "story",
    label: (
      <>
        A story-driven investigation
        <br />
        across multiple rooms
      </>
    ),
  },
  {
    icon: featureIcon2,
    key: "clues",
    label: (
      <>
        Clues that reveal motives,
        <br />
        alibis, and contradictions
      </>
    ),
  },
  {
    icon: featureIcon3,
    key: "evidence",
    label: (
      <>
        Evidence that must be
        <br />
        analyzed and connected
      </>
    ),
  },
  {
    icon: featureIcon4,
    key: "mystery",
    label: (
      <>
        A mystery that unfolds
        <br />
        as you progress
      </>
    ),
  },
];

const MISSION_PARAMS = [
  { title: "Duration", value: "60 Minutes" },
  { title: "Difficulty", value: "Medium to Hard" },
  { title: "Team Size", value: "2–6 Agents" },
  { title: "Age", value: "14+ Recommended" },
];

const PRICING = [
  { price: "Rs 2,000", label: "1–2 Detectives", featured: false },
  {
    price: "Rs 3,500",
    label: (
      <>
        3–4 Detectives
        <br />
        (Most Popular)
      </>
    ),
    featured: true,
  },
  { price: "Rs 5,500", label: "5–6 Detectives", featured: false },
];

/** Fade text in when entering viewport, out when leaving (both scroll directions). */
function useScrollFade(options = {}) {
  const ref = useRef(null);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
    const io = new IntersectionObserver(
      ([entry]) => {
        // Smooth fade: fully visible when ≥45% on screen; fade toward 0 at edges
        const r = entry.intersectionRatio;
        const t = Math.min(1, Math.max(0, (r - 0.08) / 0.37));
        setOpacity(t);
      },
      {
        threshold: thresholds,
        rootMargin: options.rootMargin ?? "0px 0px -8% 0px",
      },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [options.rootMargin]);

  return { ref, opacity };
}

function BriefingFadeText({ children, className = "" }) {
  const { ref, opacity } = useScrollFade();
  return (
    <div
      ref={ref}
      className={`transition-opacity duration-[1400ms] ease-in-out ${className}`}
      style={{ opacity }}
    >
      {children}
    </div>
  );
}

/** Desktop-only mouse.png follower; OS cursor stays visible (same as Magician). */
function MansionMouseFollower() {
  const elRef = useRef(null);
  const target = useRef({ x: -400, y: -400 });
  const current = useRef({ x: -400, y: -400 });
  const rafRef = useRef(0);

  useEffect(() => {
    const onMove = (e) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
    };

    const tick = () => {
      const el = elRef.current;
      if (el) {
        // Stick close to the tip (same damp as Magician)
        const damp = 0.65;
        current.current.x += (target.current.x - current.current.x) * damp;
        current.current.y += (target.current.y - current.current.y) * damp;
        const w = el.offsetWidth || 250;
        const h = el.offsetHeight || 150;
        // mouse.png tip is ~centered, ~37% from top
        const x = current.current.x - w * 0.5;
        const y = current.current.y - h * 0.37;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <img
      ref={elRef}
      src="/images/mansion/mouse.png"
      alt=""
      aria-hidden
      draggable={false}
      className="pointer-events-none fixed top-0 left-0 z-[9999] hidden h-[150px] w-[250px] max-w-none select-none object-contain will-change-transform min-[1024px]:block"
      style={{ transform: "translate3d(-400px, -400px, 0)" }}
    />
  );
}

/**
 * Bidirectional section reveal: fades in toward viewport center from either
 * direction (top→bottom or bottom→top), and fades back out when leaving.
 */
function useBidirectionalReveal() {
  const ref = useRef(null);
  const [reveal, setReveal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const center = rect.top + rect.height / 2;
      const dist = Math.abs(center - vh * 0.5);
      // Fully revealed near center; smoke returns as section leaves either edge
      const fadeStart = vh * 0.2;
      const fadeEnd = vh * 0.7;
      const t = 1 - (dist - fadeStart) / (fadeEnd - fadeStart);
      setReveal(Math.min(1, Math.max(0, t)));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return { ref, reveal };
}

/**
 * Smoke first. Entering the section (from top or bottom) fades smoke out and
 * shows text. Leaving either direction brings smoke back.
 */
function FindOutWhoSection() {
  const { ref, reveal } = useBidirectionalReveal();
  const smokeOpacity = 1 - reveal;
  const textOpacity = reveal;

  return (
    <section
      ref={ref}
      className="relative flex min-h-dvh flex-col items-center justify-center bg-mansion-charcoal px-[clamp(24px,6.25vw,120px)] py-[clamp(80px,8.333vw,160px)] text-center"
    >
      <div className="relative flex w-full max-w-[clamp(360px,32vw,560px)] flex-col items-center justify-center">
        <img
          src={smoke}
          alt=""
          className="pointer-events-none absolute -inset-x-[40%] -inset-y-[50%] z-20 h-[200%] w-[180%] max-w-none object-cover transition-opacity duration-[2200ms] ease-in-out"
          style={{ opacity: smokeOpacity }}
          draggable={false}
        />

        <div
          className="relative z-10 flex flex-col items-center transition-opacity duration-[2200ms] ease-in-out"
          style={{ opacity: textOpacity }}
        >
          <div className="max-w-[clamp(240px,17.604vw,338px)] space-y-[1.1em] font-qlassy text-[clamp(15px,1.146vw,22px)] leading-normal text-white">
            <p>They&apos;re all still here.</p>
            <p>No one has left the mansion.</p>
            <p>Everyone has a story.</p>
            <p>Only one of them is telling the truth.</p>
          </div>
          <p className="mt-[clamp(40px,3.125vw,60px)] font-palmore text-[clamp(42px,4.375vw,84px)] leading-normal text-white">
            Find out who.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Smoke/fog slides up from bottom when section enters; slides back down when it leaves. */
function useSectionEnter(threshold = 0.2) {
  const ref = useRef(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setEntered(entry.isIntersecting && entry.intersectionRatio >= threshold);
      },
      { threshold: [0, threshold, 0.35, 0.5, 0.75, 1] },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, entered };
}

function FinalCtaSection() {
  const { ref, entered } = useSectionEnter(0.18);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-mansion-charcoal pb-[clamp(40px,3.125vw,60px)] pt-[clamp(100px,20vw,140px)] min-[1024px]:pt-[clamp(60px,4.688vw,90px)]"
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(280px,29.427vw,565px)] overflow-hidden">
        <img
          src={fog}
          alt=""
          className={`absolute bottom-0 left-0 h-[191%] w-full object-cover object-top transition-transform duration-[1600ms] ease-in-out will-change-transform ${
            entered ? "translate-y-0" : "translate-y-full"
          }`}
        />
      </div>

      {/* "The case awaits" + candle CTA is desktop-only — absent from Figma mobile flow (609:94477 fog sits directly under Assemble Your Team) */}
      <div className="relative z-10 hidden flex-col items-center px-[clamp(24px,6.25vw,120px)] min-[1024px]:flex">
        <h2 className="max-w-[clamp(240px,18.594vw,357px)] text-center font-palmore text-[clamp(42px,4.375vw,84px)] leading-normal text-white">
          The case awaits
        </h2>
        <OpenCaseOutlineCta className="mt-[clamp(28px,2.5vw,48px)]" />
      </div>

      <footer className="relative z-10 mt-[clamp(80px,8vw,160px)] flex flex-col items-start justify-between gap-3 px-[clamp(24px,6.25vw,120px)] min-[1024px]:flex-row min-[1024px]:items-center">
        <p className="font-qlassy text-[clamp(16px,1.458vw,28px)] text-white">
          Mystery Room — All rights reserved © 2026
        </p>
        <p className="font-qlassy text-[clamp(16px,1.458vw,28px)] text-white">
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
    </section>
  );
}

function OpenCaseOutlineCta({ className = "" }) {
  // Default: public/images/mansion/cta-candle-icon.png (synced to assets). Hover: lit cta-candle-icon-1.
  // Slot sized for full wax base + lit flame; object-contain avoids cropping.
  const iconSlot =
    "pointer-events-none absolute inset-0 m-auto h-full w-auto max-h-full max-w-full object-contain transition-opacity duration-300";

  return (
    <a
      href={BOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative inline-flex h-[clamp(70px,5.521vw,106px)] w-[clamp(270px,21.042vw,404px)] items-center justify-center gap-[clamp(8px,0.625vw,12px)] overflow-visible rounded-[53px] border border-mansion-gold bg-transparent px-[clamp(20px,1.563vw,28px)] transition-colors duration-300 hover:bg-mansion-gold ${className}`}
    >
      <span
        className="relative h-[clamp(79px,6.3vw,119px)] w-[clamp(50px,4vw,76px)] shrink-0 overflow-visible"
        aria-hidden
      >
        <img
          src={ctaCandleIcon}
          alt=""
          className={`${iconSlot} translate-y-[16px] min-[1024px]:-mt-[4px] group-hover:opacity-0`}
        />
        <img
          src={ctaCandleIconLit}
          alt=""
          className={`${iconSlot} opacity-0 group-hover:opacity-100`}
        />
      </span>
      <span className="relative font-qlassy text-[clamp(18px,1.458vw,28px)] leading-normal text-white transition-colors duration-300">
        Open the Case
      </span>
    </a>
  );
}

function OpenCaseHeaderCta() {
  return (
    <a
      href={BOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-[clamp(44px,3.438vw,66px)] w-[clamp(186px,14.531vw,279px)] items-center justify-center rounded-[50px] border border-mansion-gold bg-mansion-gold font-palmore text-[clamp(18px,1.458vw,28px)] text-white transition-opacity hover:opacity-90"
    >
      Open the Case
    </a>
  );
}

/** Full-viewport tagline/CTA. Pillars slide with scroll (enter/exit reversible); clipped to section. */
function TaglineCtaSection() {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Pillar slide-in is a desktop-only flourish — mobile/tablet (<1024px)
    // always render the pillars fully in place (progress = 1, slide = 0).
    const desktopMql = window.matchMedia("(min-width: 1024px)");

    let raf = 0;
    let removeScrollListeners = () => {};

    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Visible height in viewport → 0 when off-screen, 1 once ~55% of viewport is covered
      const visible = Math.max(
        0,
        Math.min(rect.bottom, vh) - Math.max(rect.top, 0),
      );
      setProgress(Math.min(1, visible / (vh * 0.55)));
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    const applyForViewport = () => {
      removeScrollListeners();
      removeScrollListeners = () => {};

      if (reduceMotion || !desktopMql.matches) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        setProgress(1);
        return;
      }

      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      removeScrollListeners = () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        if (raf) cancelAnimationFrame(raf);
      };
    };

    applyForViewport();
    desktopMql.addEventListener("change", applyForViewport);
    return () => {
      desktopMql.removeEventListener("change", applyForViewport);
      removeScrollListeners();
    };
  }, []);

  // Desktop — Figma: pillars 742×803 in 954-tall frame; img crop 148.92%×137.64%.
  // All min-[1024px]: values below are byte-identical to the previous desktop-only rules.
  //
  // Mobile/tablet (<1024px): the source art (podium-column.png) is a 1200×1200
  // canvas containing the column (exact bbox x177–556 / y243–1067, capital to
  // base foot) plus an unrelated podium disc to the right/below (closest
  // approach to the column is ~x413–494 for y 1060–1090). The previous crop
  // window ([x 140–600, y 195–1070]) left only ~3px of vertical margin below
  // the base foot, so any sub-pixel rounding clipped the base — the frame's
  // aspect ratio + crop are now tuned so the crop window == [x 155–580,
  // y 210–1100] of that canvas: ~5–7% margin on every side, so the FULL
  // column (capital → shaft → base) always renders with room to spare, with
  // only a small, low-contrast disc-corner touch at the extreme bottom-right.
  const pillarFrame =
    "pointer-events-none absolute bottom-0 aspect-[425/890] h-[66%] w-auto overflow-hidden will-change-transform min-[1024px]:bottom-[4.8%] min-[1024px]:aspect-[742/803] min-[1024px]:h-[84.2%]";
  const pillarImgClass =
    "pointer-events-none absolute max-w-none h-[134.83%] w-[282.35%] left-[-36.47%] top-[-23.6%] min-[1024px]:h-[137.64%] min-[1024px]:w-[148.92%] min-[1024px]:left-[-20.49%] min-[1024px]:top-[-26.29%]";
  // Pinned to 0 for <1024px (progress is forced to 1 above); desktop keeps the scroll-linked slide-in.
  const slideVw = (1 - progress) * 40;

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex h-[clamp(460px,108vw,560px)] w-full items-center justify-center overflow-clip bg-mansion-charcoal px-0 min-[1024px]:h-dvh min-[1024px]:min-h-dvh"
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div
          className={`${pillarFrame} left-0`}
          style={{ transform: `translateX(${-slideVw}vw)` }}
        >
          <img src={podiumColumn} alt="" className={pillarImgClass} />
        </div>
        <div
          className={`${pillarFrame} right-0`}
          style={{ transform: `translateX(${slideVw}vw) scaleX(-1)` }}
        >
          <img src={podiumColumn} alt="" className={pillarImgClass} />
        </div>
      </div>

      <div className="relative flex max-w-[clamp(420px,40.99vw,787px)] flex-col items-center px-[clamp(16px,4vw,24px)] text-center">
        {/* Mobile/tablet — forced 2-line break per design feedback; desktop keeps its own unbroken copy below and may wrap naturally. */}
        <p className="font-palmore text-[clamp(36px,4.375vw,84px)] leading-normal text-white min-[1024px]:hidden">
          This isn&apos;t about escaping. It&apos;s about
          <br />
          uncovering the truth.
        </p>
        <p className="hidden font-palmore text-[clamp(36px,4.375vw,84px)] leading-normal text-white min-[1024px]:block">
          This isn&apos;t about escaping. It&apos;s about uncovering the
          truth.
        </p>
        {/* Candle CTA is desktop-only on mobile per Figma (604:94394 area has no CTA) */}
        <div className="hidden min-[1024px]:block">
          <OpenCaseOutlineCta className="mt-[clamp(28px,2.5vw,48px)]" />
        </div>
      </div>
    </section>
  );
}

/**
 * Mobile/tablet layout — Figma `1914:136859` (428 artboard).
 * Section horizontal padding: 15px on mobile; slightly wider on tablet.
 * Hidden from ≥1024px (desktop uses the separate tree below).
 */
function MansionMobileLayout() {
  return (
    <div className="min-[1024px]:hidden">
      {/* Header */}
      <header className="fixed left-0 top-0 z-50 flex w-full items-center justify-between bg-transparent px-[15px] pt-[15px] pb-[15px] min-[768px]:px-[30px]">
        <Link to="/" className="relative z-10">
          <img
            src="/images/landing/logo-cropped.png"
            alt="Mystery Room"
            className="h-[34px] w-[132px] object-contain min-[768px]:h-[42px] min-[768px]:w-[164px]"
          />
        </Link>
        <RoomsMenu />
      </header>

      {/* Hero — Figma ~428×391 */}
      <section className="relative h-[clamp(360px,91.36vw,520px)] w-full overflow-hidden">
        <img
          src={heroDoor}
          alt="A solitary door in a field, framed by classical columns"
          className="absolute inset-0 h-full w-full object-cover object-center"
          draggable={false}
        />
        <h1 className="absolute bottom-[clamp(12px,3vw,24px)] left-1/2 max-w-[92%] -translate-x-1/2 whitespace-nowrap text-center font-palmore text-[clamp(42px,12vw,56px)] leading-none text-white min-[768px]:left-[30px] min-[768px]:translate-x-0 min-[768px]:whitespace-normal min-[768px]:text-left min-[768px]:text-[clamp(72px,12vw,120px)]">
          The Mansion
        </h1>
      </section>

      {/* The Briefing */}
      <section className="relative bg-mansion-charcoal px-[15px] pb-[clamp(28px,6vw,40px)] pt-[clamp(28px,6vw,40px)] min-[768px]:px-[30px]">
        <h2 className="text-center font-palmore text-[clamp(42px,12.6vw,54px)] leading-none text-white min-[768px]:text-left">
          The Briefing
        </h2>
        <div className="mx-auto mt-[clamp(16px,4vw,24px)] max-w-[369px] space-y-[1.2em] text-center font-qlassy text-[clamp(12px,2.8vw,16px)] leading-normal text-white min-[768px]:mx-0 min-[768px]:text-left min-[768px]:max-w-[520px]">
          <p>Something happened last night.</p>
          <p>
            A private gathering at an old estate ended in tragedy. One of the
            guests was found dead—and everyone present claims to know nothing.
          </p>
        </div>
        <div className="mx-auto mt-[clamp(24px,5vw,36px)] w-full max-w-none space-y-[0.85em] text-center font-qlassy text-[clamp(16px,4.2vw,20px)] leading-normal text-white min-[768px]:max-w-[220px]">
          <p className="whitespace-nowrap">No forced entry.</p>
          <p className="whitespace-nowrap">No clear motive.</p>
          <p className="whitespace-nowrap">No obvious suspect.</p>
        </div>
      </section>

      {/* Pillars + tagline */}
      <section className="relative flex min-h-[clamp(240px,56vw,320px)] items-center justify-center overflow-hidden bg-mansion-charcoal px-[15px] py-[clamp(24px,5vw,40px)] min-[768px]:px-[30px]">
        <img
          src={podiumColumn}
          alt=""
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-[-40px] h-[clamp(200px,63vw,300px)] w-auto max-w-none object-contain object-bottom min-[768px]:left-[-20px]"
          draggable={false}
        />
        <img
          src={podiumColumn}
          alt=""
          aria-hidden
          className="pointer-events-none absolute bottom-0 right-[-40px] h-[clamp(200px,63vw,300px)] w-auto max-w-none -scale-x-100 object-contain object-bottom min-[768px]:right-[-20px]"
          draggable={false}
        />
        <p className="relative z-10 max-w-[272px] text-center font-palmore text-[clamp(26px,7.5vw,36px)] leading-normal text-white min-[768px]:max-w-[420px] min-[768px]:text-[clamp(32px,4.5vw,44px)]">
          This isn&apos;t about escaping. It&apos;s about uncovering the truth.
        </p>
      </section>

      {/* Find out who */}
      <section className="relative flex flex-col items-center justify-center overflow-hidden bg-mansion-charcoal px-[15px] py-[clamp(48px,12vw,80px)] min-[768px]:px-[30px]">
        <img
          src={smoke}
          alt=""
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 hidden h-[120%] w-[160%] max-w-none -translate-x-1/2 -translate-y-1/2 object-cover opacity-80 min-[768px]:block"
          draggable={false}
        />
        <div className="relative z-10 mx-auto max-w-[295px] space-y-[1.1em] text-center font-qlassy text-[clamp(16px,4.2vw,20px)] leading-normal text-white min-[768px]:max-w-[400px]">
          <p>They&apos;re all still here.</p>
          <p>No one has left the mansion.</p>
          <p>Everyone has a story.</p>
          <p>Only one of them is telling the truth.</p>
        </div>
        <p className="relative z-10 mt-[clamp(28px,7vw,48px)] text-center font-palmore text-[clamp(28px,7.5vw,40px)] leading-normal text-white">
          Find out who.
        </p>
      </section>

      {/* Inside The Case */}
      <section className="relative bg-mansion-charcoal px-[15px] py-[clamp(36px,8vw,56px)] min-[768px]:px-[30px]">
        <h2 className="text-center font-palmore text-[clamp(42px,12.6vw,54px)] leading-none text-white min-[768px]:text-left">
          Inside The Case
        </h2>
        <div className="mx-auto mt-[clamp(16px,4vw,24px)] max-w-[359px] space-y-[1.2em] text-center font-qlassy text-[clamp(14px,3.3vw,17px)] leading-normal text-white min-[768px]:mx-0 min-[768px]:text-left min-[768px]:max-w-[560px]">
          <p>
            Step into a carefully preserved scene where every detail matters.
            The mansion holds more than memories—it holds secrets.
          </p>
          <p>
            As you move from room to room, you&apos;ll gather evidence, analyze
            statements, and piece together what really happened that night.
          </p>
        </div>
        <p className="mx-auto mt-[clamp(20px,5vw,28px)] max-w-[293px] text-center font-qlassy text-[clamp(16px,4.2vw,20px)] leading-normal text-white min-[768px]:mx-0 min-[768px]:text-left">
          The truth won&apos;t be obvious. It never is.
        </p>

        <div className="mt-[clamp(28px,7vw,40px)] grid grid-cols-2 gap-x-[clamp(12px,3vw,24px)] gap-y-[clamp(28px,7vw,40px)]">
          {FEATURES.map((f) => (
            <div
              key={f.key}
              className="flex flex-col items-center text-center"
            >
              <div className="mb-[clamp(10px,2.5vw,14px)] size-[55px] shrink-0 min-[768px]:size-[68px]">
                <img
                  src={f.icon}
                  alt=""
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              </div>
              <p className="max-w-[166px] font-qlassy text-[clamp(13px,3.3vw,16px)] leading-normal text-white">
                {f.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission Parameters */}
      <section className="relative bg-mansion-charcoal px-[15px] py-[clamp(28px,6vw,48px)] min-[768px]:px-[30px]">
        <div className="relative mx-auto h-[clamp(300px,78.7vw,420px)] w-full max-w-[384px] min-[768px]:max-w-[480px]">
          <img
            src={missionTablet}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-bottom"
            draggable={false}
          />
          <div className="absolute inset-0 flex flex-col items-center px-[clamp(20px,5vw,36px)] pt-[clamp(36px,9vw,52px)]">
            <h2 className="text-center font-palmore text-[clamp(36px,12.6vw,54px)] leading-none text-white">
              Mission Parameters
            </h2>
            <div className="mt-[clamp(24px,6vw,40px)] grid w-full grid-cols-2 gap-x-[clamp(12px,3vw,28px)] gap-y-[clamp(24px,6vw,40px)]">
              {MISSION_PARAMS.map((p) => (
                <div key={p.title} className="text-center">
                  <p className="font-palmore text-[clamp(26px,7.9vw,34px)] leading-none text-mansion-gold">
                    {p.title}
                  </p>
                  <p className="mt-[clamp(4px,1vw,8px)] font-qlassy text-[clamp(13px,3.3vw,16px)] leading-normal text-white">
                    {p.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Assemble Your Team */}
      <section className="relative bg-mansion-charcoal px-[15px] pb-[clamp(24px,5vw,40px)] pt-[clamp(36px,8vw,56px)] min-[768px]:px-[30px]">
        <h2 className="mb-[clamp(24px,6vw,40px)] text-center font-palmore text-[clamp(36px,12.6vw,54px)] leading-none text-white min-[768px]:text-left">
          Assemble Your Team
        </h2>
        {/* Mobile: stacked equal-width cards */}
        <div className="mx-auto flex w-full max-w-[min(100%,340px)] flex-col items-center gap-[clamp(28px,8vw,48px)] min-[768px]:hidden">
          {PRICING.map((tier) => (
            <a
              key={tier.price}
              href={BOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Book ${tier.price} — ${typeof tier.label === "string" ? tier.label : "3–4 Detectives"}`}
              className={`relative flex w-full flex-col items-center justify-center no-underline cursor-pointer ${
                tier.featured ? "order-first" : ""
              }`}
            >
              <img
                src={parchment}
                alt=""
                className="h-[clamp(180px,52vw,240px)] w-full object-contain"
                draggable={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
                <p className="font-palmore text-[clamp(28px,8vw,40px)] leading-none text-mansion-gold">
                  {tier.price}
                </p>
                <p className="mt-[clamp(4px,1vw,8px)] font-qlassy text-[clamp(14px,3.5vw,18px)] leading-normal text-black">
                  {tier.label}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Tablet: original horizontal row */}
        <div className="mx-auto hidden max-w-[560px] items-end justify-center gap-4 min-[768px]:flex">
          {PRICING.map((tier) => (
            <a
              key={tier.price}
              href={BOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Book ${tier.price} — ${typeof tier.label === "string" ? tier.label : "3–4 Detectives"}`}
              className={`relative flex w-[32%] max-w-[160px] flex-col items-center justify-center no-underline cursor-pointer ${
                tier.featured ? "-mt-[clamp(8px,3vw,18px)]" : ""
              }`}
            >
              <img
                src={parchment}
                alt=""
                className="h-[clamp(120px,32vw,160px)] w-full object-contain"
                draggable={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-1 pb-[8%] pt-[18%] text-center">
                <p className="font-palmore text-[clamp(22px,7.9vw,34px)] leading-none text-mansion-gold">
                  {tier.price}
                </p>
                <p className="mt-[clamp(4px,1vw,8px)] font-qlassy text-[clamp(11px,3.3vw,14px)] leading-normal text-black">
                  {tier.label}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Footer + fog */}
      <section className="relative overflow-hidden bg-mansion-charcoal px-[15px] pb-[clamp(28px,6vw,40px)] pt-[clamp(60px,14vw,100px)] min-[768px]:px-[30px]">
        <img
          src={fog}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[clamp(160px,40vw,240px)] w-full object-cover object-top"
          draggable={false}
        />
        <footer className="relative z-10 flex flex-col items-center gap-2 text-center min-[768px]:items-start min-[768px]:text-left">
          <p className="font-qlassy text-[14px] text-white min-[768px]:text-[16px]">
            Mystery Room — All rights reserved © 2026
          </p>
          <p className="font-qlassy text-[14px] text-white min-[768px]:text-[16px]">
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
      </section>
    </div>
  );
}

export default function MansionPage() {
  return (
    <main className="relative w-full overflow-x-clip bg-mansion-charcoal text-white">
      {/* Mobile/tablet — Figma `1914:136859`; desktop unchanged below */}
      <MansionMobileLayout />

      {/* Desktop (≥1024px) — unchanged */}
      <div className="hidden min-[1024px]:block">
      <MansionMouseFollower />

      {/* ── Header (over hero only; scrolls away with page) ── */}
      <header className="fixed left-0 top-0 z-50 flex w-full items-center justify-between bg-transparent px-[clamp(24px,6.25vw,120px)] pt-[clamp(16px,1.563vw,30px)] pb-[clamp(16px,1.563vw,30px)]">
        <Link to="/">
          <img
            src="/images/landing/logo-cropped.png"
            alt="Mystery Room"
            className="h-[clamp(38px,2.969vw,57px)] w-[clamp(147px,11.458vw,220px)] object-contain"
          />
        </Link>
        <div className="relative z-10 ml-auto flex items-center gap-[10px] min-[768px]:gap-[14px] min-[1024px]:gap-[clamp(12px,1.04vw,20px)]">
          <OpenCaseHeaderCta />
          <RoomsMenu />
        </div>
      </header>

      {/* ── Hero — normal flow, scrolls away (no sticky/fixed) ── */}
      <section className="relative h-[clamp(300px,91.36vw,480px)] w-full overflow-hidden min-[1024px]:h-[clamp(560px,52.083vw,1000px)]">
        <img
          src={heroDoor}
          alt="A solitary door in a field, framed by classical columns"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <h1 className="absolute bottom-[clamp(16px,4vw,32px)] left-[clamp(20px,6vw,40px)] max-w-[90%] font-palmore text-[clamp(40px,21.5vw,96px)] leading-none text-white min-[1024px]:bottom-[clamp(24px,2.5vw,48px)] min-[1024px]:left-[clamp(24px,6.25vw,120px)] min-[1024px]:max-w-[95%] min-[1024px]:text-[clamp(72px,25vw,480px)]">
          The Mansion
        </h1>
      </section>

      {/* ── The Briefing — content-sized; opaque + isolated so tagline pillars cannot show through ── */}
      <section className="relative z-10 overflow-hidden bg-mansion-charcoal px-[20px] py-[30px] min-[1024px]:py-[40px]">
        {/* Mobile — Figma `604:94391`-`611:94612`: no book art, white text on charcoal.
            Title/paragraph are left-aligned (Figma x29); the short suspect list is centered (Figma x127, centered on the 428px frame). */}
        <div className="mx-auto flex w-full max-w-[520px] flex-col items-start gap-6 px-4 text-left min-[1024px]:hidden">
          <BriefingFadeText className="flex w-full flex-col items-start gap-6">
            <h2 className="font-palmore text-[clamp(36px,10vw,56px)] leading-none text-white">
              The Briefing
            </h2>
            <div className="space-y-[1.4em] font-qlassy text-[clamp(12px,3.4vw,16px)] leading-[1.55] text-white">
              <p>Something happened last night.</p>
              <p>
                A private gathering at an old estate ended in tragedy. One of the
                guests was found dead—and everyone present claims to know nothing.
              </p>
            </div>
            <div className="w-full space-y-[0.6em] text-center font-qlassy text-[clamp(15px,4vw,18px)] leading-normal text-white">
              <p>No forced entry.</p>
              <p>No clear motive.</p>
              <p>No obvious suspect.</p>
            </div>
          </BriefingFadeText>
        </div>

        {/*
          Desktop: width-first book (no 94vh scrollport). Layout height follows
          aspect-ratio so document scroll only — no transform overflow into hero.
          Content-bbox crop keeps paper filling the frame.
        */}
        <div
          className="relative mx-auto hidden min-[1024px]:block"
          style={{
            width: "min(86.4vw, 1512px)",
            aspectRatio: "1248 / 784",
          }}
        >
          <img
            src={briefingBook}
            alt="Open briefing book"
            className="pointer-events-none absolute max-w-none select-none"
            style={{
              width: `${(1536 / 1248) * 100}%`,
              height: `${(1024 / 784) * 100}%`,
              left: `${(-156 / 1248) * 100}%`,
              top: `${(-96 / 784) * 100}%`,
            }}
            draggable={false}
          />

          <BriefingFadeText className="absolute inset-0">
            {/* Left page */}
            <div className="absolute top-[12%] bottom-[15%] left-[0%] flex w-[60%] flex-col px-[15%] text-center text-black">
              <div className="ml-[50px] flex h-full w-[calc(100%-50px)] max-w-full origin-center rotate-[2.5deg] flex-col items-center">
                <h2 className="max-w-full shrink-0 pt-[40px] font-palmore text-[clamp(36px,4.5vw,84px)] leading-[1.05]">
                  The Briefing
                </h2>

                <div className="mt-[clamp(20px,3vh,48px)] w-full shrink-0 space-y-[1.25em] font-qlassy text-[clamp(13px,1.1vw,20px)] leading-[1.4]">
                  <p>Something happened last night.</p>
                  <p>
                    A private gathering at an old estate ended in tragedy. One of
                    the guests was found dead—and everyone present claims to know
                    nothing.
                  </p>
                </div>

                <div className="mt-auto mb-[50%] w-[70%] shrink-0">
                  <div className="mt[60px] space-y-[1.15em] font-qlassy text-[clamp(15px,1.4vw,26px)] leading-[1.35] whitespace-nowrap">
                    <p>No forced entry.</p>
                    <p>No clear motive.</p>
                    <p>No obvious suspect.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right page */}
            <div className="absolute top-[25%] bottom-[14%] left-[52%] flex w-[35%] flex-col px-[2%] text-center text-black">
              <div className="flex h-full w-full origin-center rotate-[-2.5deg] flex-col items-center">
                <div className="mt-[clamp(8px,1.5vh,24px)] mr-[40px] w-full shrink-0 space-y-[1.25em] font-qlassy text-[clamp(13px,1.1vw,20px)] leading-[1.4]">
                  <p>You&apos;ve been called in to investigate.</p>
                  <p>
                    The mansion remains exactly as it was that night. Every room
                    holds a piece of the story. Every guest has something to hide.
                  </p>
                </div>

                <div className="mt-auto mb-[50%] w-[75%] shrink-0 space-y-[1.15em] font-qlassy">
                  <p className="text-[clamp(15px,1.4vw,26px)] leading-[1.35]">
                    The truth is here.
                  </p>
                  <p className="text-[clamp(13px,1.1vw,20px)] leading-[1.4]">
                    You just have to find it.
                  </p>
                </div>
              </div>
            </div>
          </BriefingFadeText>
        </div>
      </section>

      {/* ── Tagline + CTA with columns (full-bleed; pillars grow on scroll) ── */}
      <TaglineCtaSection />

      {/* ── Find out who (smoke → text reveal) ── */}
      <FindOutWhoSection />

      {/* ── Inside The Case ── */}
      <section className="relative bg-mansion-charcoal px-[clamp(24px,6.25vw,120px)] py-[clamp(60px,4.688vw,90px)]">
        <h2 className="font-palmore text-[clamp(42px,4.375vw,84px)] leading-none text-white">
          Inside The Case
        </h2>
        <div className="mt-[clamp(28px,2.344vw,45px)] max-w-[clamp(480px,38.802vw,745px)] space-y-[1.2em] font-qlassy text-[clamp(15px,1.146vw,22px)] leading-normal text-white">
          <p>
            Step into a carefully preserved scene where every detail matters.
            The mansion
            <br />
            holds more than memories—it holds secrets.
          </p>
          <p>
            As you move from room to room, you&apos;ll gather evidence, analyze
            statements,
            <br />
            and piece together what really happened that night.
          </p>
        </div>
        <p className="mt-[clamp(28px,2.344vw,45px)] max-w-[clamp(300px,23.802vw,457px)] font-qlassy text-[clamp(18px,1.458vw,28px)] leading-normal text-white">
          The truth won&apos;t be obvious. It never is.
        </p>

        <div className="mt-[clamp(40px,3.125vw,60px)] grid grid-cols-2 gap-x-[clamp(16px,1.5vw,28px)] gap-y-[clamp(28px,2.5vw,48px)] min-[1024px]:grid-cols-4 min-[1024px]:gap-x-[clamp(20px,2vw,40px)]">
          {FEATURES.map((f) => (
            <div key={f.key} className="flex min-w-0 flex-col items-center text-center">
              <div className="mb-[clamp(16px,1.25vw,24px)] size-[clamp(52px,4.063vw,78px)] shrink-0">
                <img
                  src={f.icon}
                  alt=""
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="font-qlassy text-[clamp(16px,1.458vw,28px)] leading-normal text-white">
                {f.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Mission Parameters ── */}
      <section className="relative bg-mansion-charcoal px-[clamp(24px,6.25vw,120px)] py-[clamp(50px,3.906vw,75px)]">
        <div className="relative mx-auto h-[clamp(360px,27.708vw,532px)] w-full max-w-[clamp(400px,31.667vw,608px)]">
          <img
            src={missionTablet}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-bottom"
          />
          <div className="absolute inset-0 flex flex-col items-center px-[clamp(24px,2.5vw,48px)] pt-[clamp(40px,3.2vw,62px)]">
            <h2 className="text-center font-palmore text-[clamp(28px,4.375vw,84px)] leading-none text-white">
              Mission Parameters
            </h2>
            <div className="mt-[clamp(28px,2.8vw,54px)] grid w-full grid-cols-2 gap-x-[clamp(12px,1.5vw,28px)] gap-y-[clamp(20px,2vw,40px)]">
              {MISSION_PARAMS.map((p) => (
                <div key={p.title} className="text-center">
                  <p className="font-palmore text-[clamp(28px,3.333vw,64px)] leading-none text-mansion-gold">
                    {p.title}
                  </p>
                  <p className="mt-[clamp(4px,0.4vw,8px)] font-qlassy text-[clamp(14px,1.146vw,22px)] leading-normal text-white">
                    {p.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Assemble Your Team ── */}
      <section className="group/team relative bg-mansion-charcoal px-[clamp(24px,6.25vw,120px)] py-[clamp(50px,3.906vw,75px)]">
        <h2 className="mb-[clamp(40px,3.125vw,60px)] font-palmore text-[clamp(42px,4.375vw,84px)] leading-none text-white">
          Assemble Your Team
        </h2>

        <div className="relative mx-auto flex max-w-[clamp(900px,89vw,1708px)] flex-col items-center gap-[clamp(24px,2vw,40px)] min-[1024px]:flex-row min-[1024px]:items-end min-[1024px]:justify-center min-[1024px]:gap-[clamp(16px,1.5vw,28px)]">
          {/* Left candles — light up on section hover */}
          <div className="relative hidden h-[clamp(280px,26.667vw,512px)] w-[clamp(120px,14.323vw,275px)] shrink-0 overflow-hidden min-[1024px]:block">
            <img
              src={candles}
              alt=""
              className="h-full w-[196%] max-w-none object-contain object-left transition-opacity duration-[1600ms] ease-in-out group-hover/team:opacity-0"
            />
            <img
              src={candlesLit}
              alt=""
              className="absolute inset-0 h-full w-[196%] max-w-none object-contain object-left opacity-0 transition-opacity duration-[1600ms] ease-in-out group-hover/team:opacity-100"
            />
          </div>

          <div className="flex w-full flex-row items-end justify-center gap-[clamp(8px,2.5vw,16px)] min-[1024px]:flex-row min-[1024px]:items-end min-[1024px]:justify-center min-[1024px]:gap-[clamp(20px,1.563vw,30px)]">
            {PRICING.map((tier) => (
              <div
                key={tier.price}
                className={`relative flex w-[30%] max-w-[150px] flex-col items-center justify-center min-[1024px]:w-[clamp(240px,19.167vw,368px)] min-[1024px]:max-w-none ${
                  tier.featured
                    ? "-mt-[clamp(8px,3vw,18px)] min-[1024px]:-mt-[clamp(50px,5.208vw,100px)]"
                    : ""
                }`}
              >
                <img
                  src={parchment}
                  alt=""
                  className="h-[clamp(110px,32vw,170px)] w-full object-contain min-[1024px]:h-[clamp(260px,19.844vw,381px)]"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                  <p className="font-palmore text-[clamp(36px,3.333vw,64px)] leading-none text-mansion-gold">
                    {tier.price}
                  </p>
                  <p className="mt-[clamp(6px,0.5vw,10px)] font-qlassy text-[clamp(14px,1.146vw,22px)] leading-normal text-black">
                    {tier.label}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right candles — light up on section hover */}
          <div className="relative hidden h-[clamp(280px,26.667vw,512px)] w-[clamp(120px,14.323vw,275px)] shrink-0 overflow-hidden min-[1024px]:block">
            <img
              src={candles}
              alt=""
              className="h-full w-[196%] max-w-none object-contain object-left transition-opacity duration-[1600ms] ease-in-out group-hover/team:opacity-0"
            />
            <img
              src={candlesLit}
              alt=""
              className="absolute inset-0 h-full w-[196%] max-w-none object-contain object-left opacity-0 transition-opacity duration-[1600ms] ease-in-out group-hover/team:opacity-100"
            />
          </div>
        </div>
      </section>

      {/* ── Final CTA + Footer ── */}
      <FinalCtaSection />
      </div>
      <FloatingContactCta />
    </main>
  );
}

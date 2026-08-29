import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CurtainReveal from "./CurtainReveal.jsx";
import RoomsMenu from "../RoomsMenu.jsx";
import FloatingContactCta from "../FloatingContactCta.jsx";
import featureIcon1 from "../../assets/magician/feature-icon-1.png";
import featureIcon2 from "../../assets/magician/feature-icon-2.png";
import featureIcon3 from "../../assets/magician/feature-icon-3.png";
import featureIcon4 from "../../assets/magician/feature-icon-4.png";
import treasureChestClosed from "../../assets/magician/treasure-chest-closed.png";
import treasureChestOpen from "../../assets/magician/treasure-chest-open.png";
import wandIcon from "../../assets/magician/wand-icon.svg";
import podiumComposite from "../../assets/magician/podium-composite.png";

/**
 * Magician Room — Figma `616:135880` / guide §7.3
 * Titles: Maquire (`font-maquire`) — same face as Landing “Magician Room”
 * Body: DM Sans Regular from `public/fonts/DMSans_18pt-Regular.ttf`
 * Fluid sizes: clamp from 1920px artboard (MYSTERYHOME_DEVELOPMENT_GUIDE §2)
 */

const FEATURES = [
  {
    icon: featureIcon1,
    label: "A multi-space experience inspired by stage illusions",
    width: "w-full max-w-[170px] min-[1024px]:max-w-none min-[1024px]:w-[clamp(180px,14.115vw,271px)]",
  },
  {
    icon: featureIcon2,
    label: "Puzzles that challenge perception, not just logic",
    width: "w-full max-w-[163px] min-[1024px]:max-w-none min-[1024px]:w-[clamp(180px,14.115vw,271px)]",
  },
  {
    icon: featureIcon3,
    label: "Details that reveal themselves only when viewed differently",
    width: "w-full max-w-[146px] min-[1024px]:max-w-none min-[1024px]:w-[clamp(200px,15.99vw,307px)]",
  },
  {
    icon: featureIcon4,
    label: "A mystery that unfolds through observation and discovery",
    width: "w-full max-w-[160px] min-[1024px]:max-w-none min-[1024px]:w-[clamp(220px,17.448vw,335px)]",
  },
];

const MISSION_PARAMS = [
  { value: "60 Minutes", label: "Duration" },
  { value: "Medium to Hard", label: "Difficulty" },
  { value: "2–6 Agents", label: "Team Size" },
  { value: "14+ Recommended", label: "Age" },
];

const PRICING = [
  {
    price: "Rs 2,000",
    label: "1–2 Participants",
    featured: false,
  },
  {
    price: "Rs 3,500",
    label: (
      <>
        3–4 Participants
        <br />
        ( Most Popular )
      </>
    ),
    featured: true,
  },
  {
    price: "Rs 5,500",
    label: "5–6 Participants",
    featured: false,
  },
];

const BOOK_URL = "https://app.theories.consulting/book";

/** Soft glowing purple CTA — Figma 529×84 / header compact 246×66 */
function MagicianCta({
  label,
  href = BOOK_URL,
  size = "default",
  className = "",
}) {
  const isCompact = size === "compact";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-size={isCompact ? "compact" : undefined}
      className={`magician-cta group relative inline-flex shrink-0 items-center justify-center overflow-visible rounded-[50px] outline-none focus-visible:ring-2 focus-visible:ring-magician-violet/70 ${
        isCompact
          ? "h-[clamp(44px,3.438vw,66px)] w-[clamp(164px,12.813vw,246px)]"
          : "h-[clamp(56px,4.375vw,84px)] w-[clamp(353px,27.552vw,529px)] max-[1023px]:w-[min(100%,320px)]"
      } ${className}`}
    >
      {!isCompact ? (
        <>
          <span className="magician-cta__glow" aria-hidden />
          <span className="magician-cta__band" aria-hidden />
        </>
      ) : (
        <span
          aria-hidden
          className="absolute inset-0 rounded-[50px] transition-opacity duration-300 group-hover:opacity-90"
          style={{ backgroundColor: "#8235e6", border: "1px solid #8235e6" }}
        />
      )}
      <span
        className={`magician-cta__content relative z-10 flex items-center justify-center gap-[clamp(12px,0.94vw,18px)] ${
          isCompact
            ? "px-[clamp(16px,1.25vw,24px)]"
            : "px-[clamp(40px,3.125vw,60px)]"
        }`}
      >
        {!isCompact ? (
          <img
            src={wandIcon}
            alt=""
            className="size-[clamp(28px,2.188vw,40px)] shrink-0 object-contain"
          />
        ) : null}
        <span
          className={`whitespace-nowrap font-maquire leading-normal text-white ${
            isCompact
              ? "text-[clamp(16px,1.25vw,24px)]"
              : "text-[clamp(23px,1.771vw,34px)]"
          }`}
        >
          {label}
        </span>
      </span>
    </a>
  );
}

/** Slow left→right wand sweep; features reveal as the wand passes each */
const WAND_SLIDE_MS = 7600;

/** Approximate CSS cubic-bezier(0.22, 1, 0.36, 1) */
function wandEase(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // Strong ease-out close to the CSS curve used on the wand
  return 1 - Math.pow(1 - t, 3.2);
}

function IllusionFeatures() {
  const sectionRef = useRef(null);
  const rowRef = useRef(null);
  const cellRefs = useRef([]);
  const iconRefs = useRef([]);
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [layout, setLayout] = useState(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const measure = () => {
      const row = rowRef.current;
      const icons = iconRefs.current;
      const cells = cellRefs.current;
      const lastCell = cells[FEATURES.length - 1];
      if (!row || !icons[0] || !lastCell) return;

      const rowBox = row.getBoundingClientRect();
      const firstIcon = icons[0].getBoundingClientRect();
      const lastBox = lastCell.getBoundingClientRect();
      const narrow = window.innerWidth < 1024;
      const wandSize = Math.min(
        Math.max(rowBox.width * 0.28, narrow ? 96 : 192),
        narrow ? 180 : 400,
      );
      const iconCy = firstIcon.top + firstIcon.height / 2 - rowBox.top;

      // Off-screen left → park at the right edge of the viewport (stay visible, clear of content when possible)
      const startLeft = -wandSize;
      const lastRight = lastBox.right - rowBox.left;
      const gap = Math.max(24, wandSize * 0.08);
      // Keep ~55% of the wand on-screen so it never fully exits the viewport
      const maxEndLeft = window.innerWidth - rowBox.left - wandSize * 0.55;
      const endLeft = Math.min(lastRight + gap, maxEndLeft);
      const travelX = Math.max(0, endLeft - startLeft);

      const thresholds = FEATURES.map((_, i) => {
        const cell = cells[i];
        if (!cell) return 0;
        const box = cell.getBoundingClientRect();
        // Reveal once the wand center crosses the left edge of the feature
        return box.left - rowBox.left;
      });

      setLayout({
        wandSize,
        left: startLeft,
        top: iconCy - wandSize / 2,
        travelX,
        thresholds,
      });
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    if (!active || !layout) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setProgress(1);
      return;
    }

    // Mobile/tablet: show all 4 feature boxes together (no wand).
    if (!isDesktop) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / WAND_SLIDE_MS);
      setProgress(wandEase(t));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setProgress(1);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, layout, isDesktop]);

  const wandCx = layout
    ? layout.left + layout.wandSize / 2 + layout.travelX * progress
    : -9999;

  return (
    <div ref={sectionRef} className="relative mt-[clamp(40px,7.5vw,145px)] min-[1024px]:mt-[clamp(80px,7.5vw,145px)]">
      <div
        ref={rowRef}
        className="relative overflow-visible pt-[clamp(24px,4vw,80px)] pb-0 min-[768px]:pb-[clamp(24px,4vw,80px)]"
      >
        <div className="grid grid-cols-2 gap-x-[clamp(16px,2vw,40px)] gap-y-[clamp(28px,3vw,56px)] min-[1024px]:grid-cols-4 min-[1024px]:gap-x-[clamp(24px,2.5vw,48px)]">
          {FEATURES.map((f, i) => {
            // Mobile/tablet: all four reveal together once the section is active.
            // Desktop: wand sweep (unchanged).
            const revealed = isDesktop
              ? progress >= 1 ||
                (layout?.thresholds[i] != null &&
                  wandCx >= layout.thresholds[i])
              : active;

            return (
              <div
                key={f.label}
                ref={(el) => {
                  cellRefs.current[i] = el;
                }}
                className="flex min-w-0 flex-col items-center text-center transition-[opacity,transform] duration-500 ease-out"
                style={{
                  opacity: revealed ? 1 : 0,
                  transform: revealed ? "translateY(0)" : "translateY(18px)",
                }}
              >
                <div
                  ref={(el) => {
                    iconRefs.current[i] = el;
                  }}
                  className="mb-[clamp(12px,1.563vw,30px)] size-[55px] shrink-0 min-[1024px]:size-[clamp(56px,4.427vw,85px)]"
                >
                  <img
                    src={f.icon}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </div>
                <p
                  className={`font-dm-sans text-[14px] leading-normal text-white min-[1024px]:text-[clamp(15px,1.146vw,22px)] ${f.width}`}
                >
                  {f.label}
                </p>
              </div>
            );
          })}
        </div>

        {layout && (
          <div
            aria-hidden
            className="pointer-events-none absolute z-20 hidden will-change-transform min-[1024px]:block"
            style={{
              width: layout.wandSize,
              height: layout.wandSize,
              left: layout.left,
              top: layout.top,
              transform: `translateX(${layout.travelX * progress}px)`,
              opacity: active ? 1 : 0,
              transition: "opacity 0.45s ease-out",
            }}
          >
            <img
              src="/images/magician/classic-wand.png"
              alt=""
              className="h-full w-full object-contain object-center"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function MagicianPage() {
  // Desktop-only Ellipse PNG follower; OS cursor stays visible (no cursor:none)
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
        // Stick close to the tip (higher = less lag / less “avoiding”)
        const damp = 0.65;
        current.current.x += (target.current.x - current.current.x) * damp;
        current.current.y += (target.current.y - current.current.y) * damp;
        const w = el.offsetWidth || 250;
        const h = el.offsetHeight || 150;
        // Ellipse 2.png: visible glow tip starts ~38% down (transparent top padding)
        const x = current.current.x - w * 0.5;
        const y = current.current.y - h * 0.38;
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
    <>
      <img
        ref={elRef}
        src="/images/magician/Ellipse%202.png"
        alt=""
        aria-hidden
        draggable={false}
        className="pointer-events-none fixed top-0 left-0 z-[9999] hidden h-[150px] w-[250px] max-w-none select-none object-contain will-change-transform min-[1024px]:block"
        style={{ transform: "translate3d(-400px, -400px, 0)" }}
      />
      <main
        data-magician-page
        className="relative w-full overflow-x-clip bg-black text-white"
      >
      {/* ── Header (fixed to top, transparent) ── */}
      <header className="fixed left-0 top-0 z-50 flex w-full items-center justify-between bg-transparent px-[10px] pt-[15px] pb-[15px] min-[1024px]:px-[clamp(24px,6.25vw,120px)] min-[1024px]:pt-[clamp(16px,1.563vw,30px)] min-[1024px]:pb-[clamp(16px,1.563vw,30px)]">
        <Link to="/" className="relative z-10">
          <img
            src="/images/landing/logo-cropped.png"
            alt="Mystery Room"
            className="h-[34px] w-[132px] object-contain min-[1024px]:h-[clamp(38px,2.969vw,57px)] min-[1024px]:w-[clamp(147px,11.458vw,220px)]"
          />
        </Link>
        {/* CTA + Menu — Menu stays on the far right of the header */}
        <div className="relative z-10 ml-auto flex items-center gap-[10px] min-[768px]:gap-[14px] min-[1024px]:gap-[clamp(12px,1.04vw,20px)]">
          <div className="hidden min-[1024px]:block">
            <MagicianCta
              label="Step into the Act"
              size="compact"
              href={BOOK_URL}
            />
          </div>
          <RoomsMenu />
        </div>
      </header>

      {/* ── Hero — mobile Figma 428×391; desktop 1000px @1920 ── */}
      <section className="relative h-[clamp(360px,91.36vw,480px)] w-full overflow-hidden min-[1024px]:h-[clamp(560px,52.083vw,1000px)]">
        <img
          src="/images/magician/hero-stage.png"
          alt="Magician stage with top hat, crystal ball, and props"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Title ~196px / Subtitle ~399px @1920; mobile/tablet subtitle flows under SVG */}
        <div className="absolute left-1/2 top-[19.6%] w-[min(92%,455px)] -translate-x-1/2 min-[1024px]:w-[min(92%,660px)]">
          <img
            src="/images/magician/final-act-title.svg"
            alt="The Final Act"
            className="h-auto w-full select-none"
            draggable={false}
          />
          {/* Mobile only — break after first sentence */}
          <p className="mx-auto -mt-[30px] w-[min(90%,232px)] text-center font-dm-sans text-[12px] leading-normal text-white min-[768px]:hidden">
            He vanished in front of everyone.
            <br />
            The question is, how?
          </p>
          {/* Tablet — break after first sentence */}
          <p className="mx-auto mt-[20px] hidden w-[min(90%,360px)] text-center font-dm-sans text-[14px] leading-normal text-white min-[768px]:block min-[1024px]:hidden">
            He vanished in front of everyone.
            <br />
            The question is, how?
          </p>
        </div>

        {/* Desktop — break after first sentence */}
        <p className="absolute left-1/2 top-[39.9%] hidden w-[min(90%,466px)] -translate-x-1/2 text-center font-dm-sans text-[clamp(15px,1.146vw,22px)] leading-normal text-white min-[1024px]:block">
          He vanished in front of everyone.
          <br />
          The question is, how?
        </p>
      </section>

      {/* ── The Briefing ── */}
      <section className="relative bg-black px-[15px] min-[768px]:px-[10px] pb-[clamp(40px,4.688vw,90px)] pt-[25px] min-[768px]:pt-[10px] min-[1024px]:px-[clamp(24px,6.25vw,120px)] min-[1024px]:pt-[clamp(48px,9.323vw,179px)]">
        <div className="flex flex-col gap-[clamp(32px,3.5vw,64px)] min-[1024px]:flex-row min-[1024px]:items-start min-[1024px]:justify-start min-[1024px]:gap-[clamp(20px,1.5vw,32px)]">
          <div className="min-[1024px]:w-[clamp(400px,38.438vw,738px)] min-[1024px]:shrink-0">
            <h2 className="text-center font-maquire text-[54px] leading-normal text-white min-[768px]:text-left min-[768px]:text-[clamp(54px,7vw,72px)] min-[1024px]:text-[clamp(64px,6.458vw,124px)]">
              The Briefing
            </h2>
            {/* Desktop: photo under title in left column */}
            <div className="mt-[clamp(40px,4.5vw,90px)] hidden overflow-hidden min-[1024px]:block">
              <img
                src="/images/magician/briefing-photo.png"
                alt="Magician's table with cards and candlelight"
                className="h-[clamp(280px,25.625vw,492px)] w-full max-w-[clamp(400px,38.438vw,738px)] object-cover [mask-image:radial-gradient(ellipse_72%_78%_at_50%_48%,#000_42%,transparent_78%)]"
              />
            </div>
          </div>

          {/* Drop-cap narrative — Figma: absolute Maquire “D” over DM Sans body (tablet+) */}
          <div className="relative w-full min-[1024px]:max-w-[clamp(360px,42vw,806px)] min-[1024px]:flex-1 min-[1024px]:-ml-[50px] min-[1024px]:pt-[0.15em]">
            <span
              className="pointer-events-none absolute left-0 top-0 z-10 hidden font-maquire text-[54px] leading-[0.85] text-magician-violet min-[768px]:block min-[1024px]:text-[clamp(72px,6.458vw,124px)]"
              aria-hidden="true"
            >
              D
            </span>
            <div className="magician-briefing-copy pl-0 pt-[0.12em] text-center min-[768px]:pl-[clamp(28px,3.55vw,68px)] min-[768px]:text-left">
              <p className="mt-0 min-[768px]:-mt-[8px] min-[1024px]:-mt-[25px]">
                <span className="min-[768px]:hidden">D</span>
                uring a private performance, a renowned magician prepared for
                his final act—one he claimed would blur the line between
                illusion and reality.
              </p>
              <p className="mt-[1.35em]">
                The audience watched as he stepped into the trick…
                <br />
                <span className="text-magician-violet">and vanished.</span>
              </p>
              <p className="mt-[1.35em]">
                At first, it felt intentional. Part of the performance.
                <br />
                But the show never resumed.
              </p>
              <p className="mt-[1.35em]">
                Since that night, strange details have surfaced—props appearing
                where they shouldn&apos;t be, mechanisms that don&apos;t behave
                as expected, and illusions that seem to operate without
                explanation.
              </p>
              <p className="mt-[1.35em] font-maquire text-[18px] leading-normal text-magician-violet min-[1024px]:text-[clamp(23px,1.771vw,34px)]">
                You&apos;ve been brought in to investigate.
              </p>
              <p className="mt-[1.35em]">
                This isn&apos;t just a stage.
                <br />
                It&apos;s a system of misdirection, built to deceive.
              </p>
              <p className="mt-[1.35em]">
                And if you&apos;re going to understand what happened…
                <br />
                you&apos;ll need to see through it.
              </p>
            </div>
          </div>

          {/* Mobile/tablet: photo after narrative (Figma 1929:42862) */}
          <div className="mx-auto w-full max-w-[368px] overflow-hidden min-[1024px]:hidden">
            <img
              src="/images/magician/briefing-photo.png"
              alt="Magician's table with cards and candlelight"
              className="h-[246px] w-full object-cover [mask-image:radial-gradient(ellipse_72%_78%_at_50%_48%,#000_42%,transparent_78%)] min-[768px]:h-[clamp(246px,32vw,320px)]"
            />
          </div>
        </div>
      </section>

      {/* ── Look closer ── */}
      <section className="relative bg-black px-[15px] min-[768px]:px-[10px] pb-0 pt-[10px] min-[768px]:pb-[clamp(40px,4.688vw,90px)] min-[1024px]:px-[clamp(24px,6.25vw,120px)] min-[1024px]:pt-[clamp(28px,4.74vw,91px)]">
        <div className="mx-auto flex w-full flex-col items-center text-center min-[1024px]:max-w-[clamp(320px,39.74vw,763px)]">
          <p className="font-dm-sans text-[14px] leading-normal text-white min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
            What your eyes see… may not be what it is. Every movement, every
            object, every detail could be part of the trick.
          </p>
          <p className="mt-[clamp(12px,1.25vw,24px)] font-maquire text-[18px] leading-normal text-magician-purple min-[1024px]:text-[clamp(23px,1.771vw,34px)]">
            Look closer.
          </p>
          <div className="mt-[clamp(48px,4.5vw,88px)] hidden min-[1024px]:block">
            <MagicianCta label="Step Into the Act" />
          </div>
        </div>

        <CurtainReveal />
      </section>

      {/* ── Inside The Illusion ── */}
      <section className="relative bg-black px-[15px] min-[768px]:px-[10px] pb-0 pt-[25px] min-[768px]:pb-[clamp(48px,6.25vw,120px)] min-[768px]:pt-[clamp(40px,6.25vw,120px)] min-[1024px]:px-[clamp(24px,6.25vw,120px)] min-[1024px]:pt-[clamp(40px,6.25vw,120px)]">
        <h2 className="w-full text-center font-maquire text-[54px] leading-normal text-white min-[768px]:text-left min-[768px]:text-[clamp(54px,7vw,72px)] min-[1024px]:max-w-[clamp(311px,36.094vw,693px)] min-[1024px]:text-[clamp(64px,6.458vw,124px)]">
          Inside The Illusion
        </h2>

        <div className="mt-[clamp(24px,2.8vw,54px)] w-full space-y-[1.4em] text-center font-dm-sans text-[14px] leading-normal text-white min-[768px]:text-left min-[1024px]:max-w-[clamp(363px,53.854vw,1034px)] min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
          <p>
            Step into a performance where nothing behaves the way you expect. The
            stage is more than a setting—it&apos;s a carefully constructed
            experience designed to guide what you see… and what you don&apos;t.
          </p>
          <p>
            As you move through the space, you&apos;ll need to question
            everything. What seems obvious may be misleading, and what feels
            impossible may be intentional.
          </p>
        </div>

        <p className="mx-auto mt-[clamp(20px,2.344vw,45px)] max-w-[209px] text-center font-maquire text-[18px] leading-normal text-magician-purple min-[768px]:mx-0 min-[768px]:text-left min-[1024px]:max-w-none min-[1024px]:whitespace-nowrap min-[1024px]:text-[clamp(23px,1.771vw,34px)]">
          The truth isn&apos;t hidden. It&apos;s disguised.
        </p>

        <IllusionFeatures />
      </section>

      {/* ── Mission Parameters ── */}
      <section className="relative bg-black px-[15px] min-[768px]:px-[10px] pb-[clamp(40px,4.688vw,90px)] pt-[25px] min-[768px]:pt-[clamp(36px,3.125vw,60px)] min-[1024px]:px-[clamp(24px,6.25vw,120px)]">
        <div className="relative flex flex-col gap-[clamp(28px,3vw,58px)]">
          <div className="flex flex-wrap items-start gap-[clamp(16px,1.5vw,28px)]">
            <h2 className="w-full text-center font-maquire text-[54px] leading-normal text-white min-[768px]:text-left min-[768px]:text-[clamp(54px,7vw,72px)] min-[1024px]:max-w-[clamp(358px,41.875vw,804px)] min-[1024px]:text-[clamp(64px,6.458vw,124px)]">
              Mission Parameters
            </h2>
            <img
              src="/images/magician/top-hat.png"
              alt=""
              className="magician-top-hat -ml-[85px] mt-[clamp(-40px,-2.5vw,-20px)] hidden h-[clamp(140px,13.4vw,257px)] w-[clamp(138px,13.28vw,255px)] object-contain min-[1024px]:block"
            />
          </div>

          <div className="mx-auto grid w-full max-w-[276px] grid-cols-2 gap-x-[clamp(16px,3vw,60px)] gap-y-[clamp(28px,2.5vw,48px)] min-[768px]:max-w-[480px] min-[1024px]:mx-0 min-[1024px]:flex min-[1024px]:max-w-none min-[1024px]:grid-cols-none min-[1024px]:justify-between min-[1024px]:gap-x-0 min-[1024px]:gap-y-0">
            {MISSION_PARAMS.map((p) => (
              <div
                key={p.label}
                className="text-center min-[1024px]:shrink-0"
              >
                <p
                  className={`font-maquire leading-normal text-magician-purple min-[1024px]:whitespace-nowrap min-[1024px]:text-[clamp(29px,2.292vw,44px)] ${
                    p.label === "Age"
                      ? "whitespace-nowrap text-[20px] min-[768px]:text-[24px]"
                      : "text-[24px]"
                  }`}
                >
                  {p.value}
                </p>
                <p className="mt-[clamp(6px,0.625vw,12px)] font-dm-sans text-[14px] leading-normal text-white min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
                  {p.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Assemble Your Participants — Figma 616:135899
           Sides: closed 452×274; Mid: open 470×523; prices share Y; chests bottom-aligned ──
           Mobile 1929:42903: featured first, then 1–2, then 5–6 ── */}
      <section className="relative bg-black px-[15px] min-[768px]:px-[10px] pb-[clamp(48px,6.25vw,120px)] pt-[clamp(32px,2.969vw,57px)] min-[1024px]:px-[clamp(24px,6.25vw,120px)]">
        <h2 className="mx-auto w-full max-w-[80%] text-center font-maquire text-[54px] leading-normal text-white min-[768px]:mx-0 min-[768px]:max-w-none min-[768px]:text-left min-[768px]:text-[clamp(54px,7vw,72px)] min-[1024px]:max-w-[clamp(254px,58.229vw,1118px)] min-[1024px]:text-[clamp(64px,6.458vw,124px)]">
          Assemble Your Participants
        </h2>

        <div className="mt-3 grid grid-cols-1 gap-x-[clamp(16px,2.5vw,48px)] gap-y-[clamp(36px,4vw,72px)] min-[768px]:mt-[clamp(40px,5.5vw,110px)] min-[1024px]:grid-cols-3">
          {PRICING.map((tier) => (
            <a
              key={tier.price}
              href={BOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Book ${tier.price} — ${typeof tier.label === "string" ? tier.label : "3–4 Participants"}`}
              className={`relative mx-auto flex w-full max-w-[292px] flex-col items-center text-center no-underline max-[1023px]:cursor-pointer min-[1024px]:pointer-events-none min-[1024px]:h-[clamp(300px,27.24vw,523px)] min-[1024px]:max-w-[clamp(280px,24.479vw,470px)] ${
                tier.featured ? "order-first min-[1024px]:order-none" : ""
              }`}
            >
              {/* Featured mobile: center copy in open-chest glow (design). Tablet stacks; desktop top-[24%]. */}
              <div
                className={`z-10 ${
                  tier.featured
                    ? "absolute inset-0 flex -translate-y-[10px] flex-col items-center justify-center px-2 pb-[22%] pt-[6%] min-[768px]:relative min-[768px]:inset-auto min-[768px]:block min-[768px]:translate-y-0 min-[768px]:px-0 min-[768px]:pb-0 min-[768px]:pt-0 min-[1024px]:absolute min-[1024px]:inset-auto min-[1024px]:left-1/2 min-[1024px]:top-[24%] min-[1024px]:-translate-x-1/2"
                    : "relative min-[1024px]:absolute min-[1024px]:left-1/2 min-[1024px]:top-[24%] min-[1024px]:-translate-x-1/2"
                }`}
              >
                <p className="font-maquire text-[24px] leading-normal text-magician-purple min-[1024px]:text-[clamp(29px,2.292vw,44px)]">
                  {tier.price}
                </p>
                <p
                  className={`mt-[clamp(4px,0.4vw,8px)] font-dm-sans text-[14px] leading-normal min-[1024px]:text-[clamp(15px,1.146vw,22px)] ${
                    tier.featured ? "text-magician-purple" : "text-white"
                  }`}
                >
                  {tier.label}
                </p>
              </div>
              <img
                src={tier.featured ? treasureChestOpen : treasureChestClosed}
                alt=""
                className={`relative z-0 w-full object-contain object-bottom min-[1024px]:absolute min-[1024px]:bottom-0 min-[1024px]:left-1/2 min-[1024px]:mt-0 min-[1024px]:-translate-x-1/2 ${
                  tier.featured
                    ? "mt-0 h-[min(72vw,340px)] max-w-[320px] min-[768px]:mt-[clamp(12px,1vw,20px)] min-[768px]:h-[clamp(260px,70vw,326px)] min-[768px]:max-w-[292px] min-[1024px]:mt-0 min-[1024px]:h-[clamp(300px,27.24vw,523px)] min-[1024px]:max-w-[clamp(280px,24.479vw,470px)]"
                    : "mt-[clamp(12px,1vw,20px)] h-[clamp(140px,41vw,176px)] max-w-[290px] min-[1024px]:h-[clamp(160px,14.271vw,274px)] min-[1024px]:max-w-[clamp(260px,23.54vw,452px)]"
                }`}
              />
            </a>
          ))}
        </div>
      </section>

      {/* ── Final CTA + podium + footer ── Figma Group 280: footer overlays fog
           Mobile 1929:42949: podium + credits only (no tagline/CTA) ── */}
      <section className="relative overflow-hidden bg-black pt-[clamp(40px,5.208vw,100px)] min-[1024px]:pt-[clamp(60px,5.208vw,100px)]">
        <div className="relative z-10 mx-auto hidden w-full max-w-[clamp(480px,40vw,760px)] flex-col items-center px-[clamp(24px,6.25vw,120px)] text-center min-[1024px]:flex">
          <p className="whitespace-nowrap font-dm-sans text-[clamp(14px,1.146vw,22px)] leading-normal text-white">
            The stage is set. The clock is ticking.
            <br />
            Will you uncover the truth… or become part of the act?
          </p>
          <MagicianCta
            label="Reserve Your Time"
            className="mt-[clamp(48px,4.5vw,84px)]"
          />
        </div>

        {/* Podium + fog to section bottom — no black strip under mist */}
        <div className="pointer-events-none relative mt-[clamp(24px,4vw,80px)] h-[clamp(160px,40vw,220px)] w-full min-[1024px]:mt-[clamp(40px,4vw,80px)] min-[1024px]:h-[clamp(260px,25.5vw,490px)]">
          <img
            src={podiumComposite}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-bottom"
          />
        </div>

        {/* Footer sits on the fog (Figma y overlays podium), not on a black bar */}
        <footer className="pointer-events-auto absolute inset-x-0 bottom-[clamp(12px,1.5vw,32px)] z-20 flex flex-col items-center justify-between gap-2 px-[30px] text-center min-[768px]:items-start min-[768px]:text-left min-[1024px]:flex-row min-[1024px]:items-center min-[1024px]:gap-3 min-[1024px]:px-[clamp(24px,6.25vw,120px)] min-[1024px]:pb-[12px]">
          <p className="font-dm-sans text-[14px] leading-normal text-white min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
            Mystery Room — All rights reserved ©&nbsp;2026
          </p>
          <p className="font-dm-sans text-[14px] leading-normal text-white min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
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
      <FloatingContactCta />
    </main>
    </>
  );
}

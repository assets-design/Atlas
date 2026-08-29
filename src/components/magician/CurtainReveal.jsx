import { useEffect, useRef, useState } from "react";
import curtainLeft from "../../assets/magician/curtain-left-panel.png";
import curtainRight from "../../assets/magician/curtain-right-panel.png";
import curtainRod from "../../assets/magician/curtain-rod-continuous.png";

/**
 * Curtain interlude — Framer Curtain Section `SPD1VmhkF`
 * Closed (`aIXMJPJRm` 1400×800) → Open via scroll on /the-magician-room.
 *
 * Mobile/tablet: max-width 1200. Desktop matches design refs (~900×~800,
 * near-square stage) so fabric reads full when closed and ~7% edge strips
 * when open. Rod stays fixed to the stage width.
 *
 * Open travel: tablet −32/+30; mobile −35/+35; desktop −43/+43 (design open).
 */
const LEFT_CLOSED_TX = 0;
const RIGHT_CLOSED_TX = 0;
/** Tablet open travel — panels slide mostly off-stage. */
const LEFT_OPEN_TX = -32;
const RIGHT_OPEN_TX = 30;
/** Extra travel on mobile only — tablet keeps LEFT/RIGHT_OPEN_TX. */
const LEFT_OPEN_TX_MOBILE = -35;
const RIGHT_OPEN_TX_MOBILE = 35;
/** Desktop: partial open — 15% more travel than 30 (≈34.5). */
const LEFT_OPEN_TX_DESKTOP = -34.5;
const RIGHT_OPEN_TX_DESKTOP = 34.5;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export default function CurtainReveal() {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsMobile(mqMobile.matches);
      setIsDesktop(mqDesktop.matches);
    };
    sync();
    mqMobile.addEventListener("change", sync);
    mqDesktop.addEventListener("change", sync);
    return () => {
      mqMobile.removeEventListener("change", sync);
      mqDesktop.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      setProgress(1);
      return;
    }

    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.9;
      const end = vh * 0.32;
      const raw = (start - rect.top) / (start - end);
      const next = Math.min(1, Math.max(0, raw));
      setProgress((prev) => (Math.abs(prev - next) < 0.004 ? prev : next));
    };

    const onScrollOrResize = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  const t = progress;
  const leftOpenTx = isMobile
    ? LEFT_OPEN_TX_MOBILE
    : isDesktop
      ? LEFT_OPEN_TX_DESKTOP
      : LEFT_OPEN_TX;
  const rightOpenTx = isMobile
    ? RIGHT_OPEN_TX_MOBILE
    : isDesktop
      ? RIGHT_OPEN_TX_DESKTOP
      : RIGHT_OPEN_TX;
  const leftTx = lerp(LEFT_CLOSED_TX, leftOpenTx, t);
  const rightTx = lerp(RIGHT_CLOSED_TX, rightOpenTx, t);
  const copyOpacity = 0.15 + t * 0.85;
  const opened = t > 0.55;

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto mt-[clamp(32px,5.2vw,100px)] w-full max-w-[min(100%,1200px)] min-[1024px]:max-w-[900px]"
      aria-label="Curtain interlude"
      aria-expanded={opened}
    >
      {/* Mobile Figma ~358×377; tablet 4/3; desktop fixed 60vh */}
      <div className="relative aspect-[358/377] w-full overflow-hidden bg-black min-[768px]:aspect-[4/3] min-[1024px]:aspect-auto min-[1024px]:h-[60vh]">
        {/* Center copy — fades in as curtains open */}
        <div
          className="absolute inset-0 z-0 flex items-center justify-center px-[clamp(16px,4vw,64px)] text-center"
          style={{ opacity: copyOpacity }}
        >
          <div className="flex w-full max-w-[265px] flex-col items-center gap-4 min-[1024px]:max-w-[417px] min-[1024px]:gap-6">
            <div className="w-full font-dm-sans text-[14px] font-normal leading-[1.5] text-white min-[1024px]:text-[clamp(15px,1.375vw,22px)]">
              <p>You&apos;re searching for how he disappeared.</p>
              <p>That&apos;s not the right question.</p>
            </div>
            <div className="w-full font-dm-sans text-[14px] font-normal leading-[1.5] text-white min-[1024px]:text-[clamp(15px,1.375vw,22px)]">
              <p>The answer isn&apos;t hidden.</p>
              <p>It&apos;s right in front of you.</p>
            </div>
            <p className="w-full font-maquire text-[18px] font-normal leading-[1.2] text-magician-purple min-[1024px]:text-[clamp(22px,2.125vw,34px)]">
              You just haven&apos;t seen it yet.
            </p>
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-0 z-10"
          aria-hidden="true"
        >
          {/* Curtains: stop at red finials (not rod tips) — ~3.5% inset each side */}
          <div className="absolute inset-0 min-[1024px]:inset-x-auto min-[1024px]:left-1/2 min-[1024px]:top-0 min-[1024px]:bottom-0 min-[1024px]:w-[70%] min-[1024px]:-translate-x-1/2">
            <div className="absolute inset-y-0 left-[3.5%] right-[3.5%] overflow-hidden">
              <div
                className="absolute inset-0 will-change-transform"
                style={{ transform: `translate3d(${leftTx.toFixed(4)}%, 0, 0)` }}
              >
                <img
                  src={curtainLeft}
                  alt=""
                  className="absolute inset-0 size-full object-cover object-top"
                  draggable={false}
                  loading="lazy"
                />
              </div>

              <div
                className="absolute inset-0 will-change-transform"
                style={{ transform: `translate3d(${rightTx.toFixed(4)}%, 0, 0)` }}
              >
                <img
                  src={curtainRight}
                  alt=""
                  className="absolute inset-0 size-full object-cover object-top"
                  draggable={false}
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Rod — full stage on mobile/tablet; user-set width centered on desktop */}
          <div className="absolute inset-x-0 top-0 z-20 min-[1024px]:inset-x-auto min-[1024px]:left-1/2 min-[1024px]:w-[70%] min-[1024px]:-translate-x-1/2">
            <img
              src={curtainRod}
              alt=""
              className="block w-full max-w-none"
              style={{ height: "auto", opacity: 1 }}
              draggable={false}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

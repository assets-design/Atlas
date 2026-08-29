import { useEffect, useRef } from "react";

/**
 * Inside the Investigation — features + desktop one-shot video.
 * Mobile/tablet: feature icon grid (unchanged).
 * Desktop: full-width video plays once when it enters view, then stops.
 */

const FEATURES = [
  {
    icon: "/images/president/feature-icon-1.png",
    lines: ["A multi-room", "investigation"],
  },
  {
    icon: "/images/president/feature-icon-2.png",
    lines: ["Clues that connect", "across spaces"],
  },
  {
    icon: "/images/president/feature-icon-3.png",
    lines: ["Details that reward", "careful observation"],
  },
  {
    icon: "/images/president/feature-icon-4.png",
    lines: ["A story that unfolds", "as you progress"],
  },
];

const DESKTOP_VIDEO_SRC = "/videos/mystery room_01.webm";

function FeatureLabel({ lines, className = "text-white" }) {
  return (
    <p
      className={`text-center font-jmh-typewriter text-[14px] leading-normal min-[1024px]:text-[22px] ${className}`}
    >
      {lines.map((line) => (
        <span key={line} className="block whitespace-nowrap">
          {line}
        </span>
      ))}
    </p>
  );
}

function FeaturesGrid() {
  return (
    <div className="mx-auto grid w-full max-w-[380px] grid-cols-2 gap-x-[clamp(16px,4vw,40px)] gap-y-[clamp(28px,2.344vw,45px)] min-[768px]:max-w-[520px] min-[1024px]:mx-0 min-[1024px]:max-w-none min-[1024px]:grid-cols-4 min-[1024px]:gap-x-[clamp(48px,3.75vw,72px)]">
      {FEATURES.map((f, i) => (
        <div
          key={i}
          className="flex min-w-0 flex-col items-center px-1 text-center"
        >
          <div className="mb-[12px] size-[55px] min-[1024px]:mb-[30px] min-[1024px]:size-[72px]">
            <img src={f.icon} alt="" className="h-full w-full object-contain" />
          </div>
          <FeatureLabel lines={f.lines} />
        </div>
      ))}
    </div>
  );
}

/**
 * Full-width video: plays once start → end when it enters the viewport, then stops.
 * Context menu / download affordances disabled (browser-limited).
 */
function DesktopOnceVideo() {
  const videoRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    if (!mq.matches) return undefined;

    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!video || !wrap) return undefined;

    let started = false;

    video.muted = true;
    video.playsInline = true;
    video.loop = false;
    video.playbackRate = 1;
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      /* ignore */
    }

    const onEnded = () => {
      video.pause();
      const dur = video.duration;
      if (dur && Number.isFinite(dur)) {
        try {
          video.currentTime = Math.max(0, dur - 0.05);
        } catch {
          /* ignore */
        }
      }
    };

    const playOnce = () => {
      if (started) return;
      started = true;
      void video.play().catch(() => {
        started = false;
      });
    };

    video.addEventListener("ended", onEnded);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          playOnce();
        }
      },
      { threshold: [0, 0.35, 0.5] },
    );
    io.observe(wrap);

    return () => {
      io.disconnect();
      video.removeEventListener("ended", onEnded);
      video.pause();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative mt-[clamp(48px,4vw,80px)] hidden w-full bg-black min-[1024px]:block"
    >
      <video
        ref={videoRef}
        className="block h-auto w-full object-contain"
        src={DESKTOP_VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        controls={false}
        controlsList="nodownload noplaybackrate noremoteplayback"
        disablePictureInPicture
        disableRemotePlayback
        onContextMenu={(e) => e.preventDefault()}
        draggable={false}
        aria-label="Inside the Investigation"
      />
    </div>
  );
}

export default function InvestigationMagnifier() {
  return (
    <section className="relative bg-black py-[clamp(40px,8vw,90px)] min-[1024px]:py-[clamp(60px,4.688vw,90px)]">
      <div className="px-[30px] min-[1024px]:px-[clamp(80px,6.25vw,120px)]">
        <h2 className="text-center font-fira-extra-condensed text-[44px] font-bold leading-none text-white min-[768px]:text-left min-[768px]:text-[clamp(44px,5.5vw,72px)] min-[1024px]:text-[clamp(83px,6.458vw,124px)]">
          Inside the Investigation
        </h2>
        <div className="mx-auto mt-[clamp(24px,3.125vw,60px)] max-w-[368px] space-y-[1.2em] text-center font-jmh-typewriter text-[12px] leading-normal text-white min-[768px]:mx-0 min-[768px]:text-left min-[768px]:max-w-[520px] min-[768px]:text-[14px] min-[1024px]:max-w-[clamp(742px,57.969vw,1113px)] min-[1024px]:text-[clamp(15px,1.146vw,22px)]">
          <p>
            Step inside a controlled environment where every detail has been placed for a reason.
            What appears ordinary at first glance quickly begins to unravel.
          </p>
          <p>
            As you move through the space, you&apos;ll need to analyze, connect, and question everything
            in front of you. The deeper you go, the clearer it becomes—nothing is accidental.
          </p>
        </div>

        {/* Mobile / tablet — feature icons (unchanged) */}
        <div className="relative mt-[clamp(40px,3.125vw,60px)] overflow-visible pt-[clamp(24px,3vw,60px)] pb-[clamp(24px,3vw,60px)] min-[1024px]:hidden">
          <FeaturesGrid />
        </div>
      </div>

      <DesktopOnceVideo />
    </section>
  );
}

/**
 * FluidGlass — live zoom magnifier (President room, desktop).
 *
 * Real zoom = DOM clone of the page, scaled around the cursor inside a
 * circular clip. That samples the same text/images under the pointer
 * (CSS backdrop alone cannot magnify).
 *
 * Videos can't clone playback → stamp the current frame into a same-size
 * <img> so layout below the video stays aligned.
 */
import { useEffect, useRef } from "react";

const INTERACTIVE_SEL =
  "a, button, [role='button'], input, textarea, select, label, [data-cta], [aria-label='Menu']";

const MAGNIFY = 1.85;

function isOverUi(clientX, clientY) {
  const hit = document.elementFromPoint(clientX, clientY);
  if (!hit) return false;
  if (hit.closest?.("[data-fluid-glass]")) return false;
  return !!hit.closest?.(INTERACTIVE_SEL);
}

function videoFrameImage(liveVid) {
  const img = document.createElement("img");
  img.alt = "";
  img.setAttribute("data-fg-video", "1");
  img.className = liveVid.className;

  const rect = liveVid.getBoundingClientRect();
  const dw = Math.max(1, Math.round(rect.width || liveVid.clientWidth || 1));
  const dh = Math.max(1, Math.round(rect.height || liveVid.clientHeight || 1));
  const cs = getComputedStyle(liveVid);

  img.style.cssText = liveVid.style.cssText;
  img.style.display = cs.display === "inline" ? "block" : cs.display;
  img.style.width = `${dw}px`;
  img.style.height = `${dh}px`;
  img.style.maxWidth = "none";
  img.style.objectFit = cs.objectFit || "contain";
  img.style.objectPosition = cs.objectPosition || "center";
  img.style.background = "#050505";
  img.width = dw;
  img.height = dh;

  const vw = liveVid.videoWidth;
  const vh = liveVid.videoHeight;
  if (vw > 0 && vh > 0 && liveVid.readyState >= 2) {
    try {
      const c = document.createElement("canvas");
      c.width = vw;
      c.height = vh;
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.drawImage(liveVid, 0, 0, vw, vh);
        img.src = c.toDataURL("image/jpeg", 0.88);
      }
    } catch {
      /* ignore */
    }
  }
  return img;
}

function stampVideos(page, clone) {
  const lives = page.querySelectorAll("video");
  clone.querySelectorAll("video").forEach((node, i) => {
    const live = lives[i];
    if (!live) {
      const ph = document.createElement("div");
      ph.style.width = "100%";
      ph.style.aspectRatio = "16 / 9";
      ph.style.background = "#050505";
      node.replaceWith(ph);
      return;
    }
    node.replaceWith(videoFrameImage(live));
  });
}

function updateVideoFrames(page, clone) {
  const lives = page.querySelectorAll("video");
  clone.querySelectorAll("[data-fg-video]").forEach((img, i) => {
    const live = lives[i];
    if (!live || live.readyState < 2 || !live.videoWidth) return;
    try {
      const c = document.createElement("canvas");
      c.width = live.videoWidth;
      c.height = live.videoHeight;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(live, 0, 0);
      img.src = c.toDataURL("image/jpeg", 0.85);

      const rect = live.getBoundingClientRect();
      img.style.width = `${Math.max(1, Math.round(rect.width))}px`;
      img.style.height = `${Math.max(1, Math.round(rect.height))}px`;
    } catch {
      /* ignore */
    }
  });
}

function buildClone(page) {
  const clone = page.cloneNode(true);
  clone.removeAttribute("data-president-page");
  clone.setAttribute("aria-hidden", "true");
  clone.querySelectorAll("[data-fluid-glass]").forEach((n) => n.remove());
  clone.querySelectorAll("canvas").forEach((n) => n.remove());
  stampVideos(page, clone);
  clone.style.pointerEvents = "none";
  clone.style.margin = "0";
  clone.style.position = "absolute";
  clone.style.transform = "none";
  return clone;
}

/**
 * @param {{ mode?: string, lensProps?: { sizePx?: number }, className?: string }} props
 */
export default function FluidGlass({
  mode = "lens",
  lensProps = {},
  className = "",
}) {
  const lensRef = useRef(null);
  const zoomRef = useRef(null);
  const holderRef = useRef(null);
  const pointer = useRef({ x: -400, y: -400, hide: true, seen: false });
  const smoothed = useRef({ x: -400, y: -400 });
  const rafRef = useRef(0);
  const sizePx = Math.max(8, lensProps.sizePx ?? 50);

  // Build / refresh the page clone used for magnification
  useEffect(() => {
    if (mode !== "lens") return undefined;

    let cancelled = false;
    let rebuildTimer = 0;
    let videoTimer = 0;

    const placeClone = (clone, page) => {
      const rect = page.getBoundingClientRect();
      clone.style.left = `${rect.left}px`;
      clone.style.top = `${rect.top}px`;
      clone.style.width = `${page.offsetWidth}px`;
    };

    const rebuild = () => {
      if (cancelled) return;
      const page = document.querySelector("[data-president-page]");
      const holder = holderRef.current;
      if (!page || !holder) return;
      holder.innerHTML = "";
      const clone = buildClone(page);
      placeClone(clone, page);
      holder.appendChild(clone);
    };

    const reposition = () => {
      const page = document.querySelector("[data-president-page]");
      const clone = holderRef.current?.firstElementChild;
      if (!page || !clone) {
        rebuild();
        return;
      }
      placeClone(clone, page);
      updateVideoFrames(page, clone);
    };

    const scheduleRebuild = (ms = 100) => {
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(rebuild, ms);
    };

    rebuild();
    scheduleRebuild(250);

    const onScroll = () => {
      reposition();
      // Full rebuild after scroll settles — keeps sections below video correct
      scheduleRebuild(120);
    };
    const onResize = () => scheduleRebuild(150);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    document.querySelectorAll("[data-president-page] img").forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", () => scheduleRebuild(80), { once: true });
      }
    });

    const videos = [...document.querySelectorAll("[data-president-page] video")];
    const onVid = () => scheduleRebuild(60);
    videos.forEach((v) => {
      v.addEventListener("loadeddata", onVid);
      v.addEventListener("seeked", onVid);
      v.addEventListener("play", onVid);
      v.addEventListener("ended", onVid);
    });

    const pulse = () => {
      if (cancelled) return;
      const page = document.querySelector("[data-president-page]");
      const clone = holderRef.current?.firstElementChild;
      if (page && clone) updateVideoFrames(page, clone);
      videoTimer = window.setTimeout(pulse, 100);
    };
    pulse();

    return () => {
      cancelled = true;
      window.clearTimeout(rebuildTimer);
      window.clearTimeout(videoTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      videos.forEach((v) => {
        v.removeEventListener("loadeddata", onVid);
        v.removeEventListener("seeked", onVid);
        v.removeEventListener("play", onVid);
        v.removeEventListener("ended", onVid);
      });
    };
  }, [mode]);

  // Follow cursor + apply zoom transform
  useEffect(() => {
    if (mode !== "lens") return undefined;

    const onMove = (e) => {
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      pointer.current.hide = isOverUi(e.clientX, e.clientY);
      pointer.current.seen = true;
    };

    const tick = () => {
      const lens = lensRef.current;
      const zoom = zoomRef.current;
      if (lens && zoom && pointer.current.seen) {
        const damp = 0.55;
        smoothed.current.x += (pointer.current.x - smoothed.current.x) * damp;
        smoothed.current.y += (pointer.current.y - smoothed.current.y) * damp;

        const cx = smoothed.current.x;
        const cy = smoothed.current.y;
        const left = cx - sizePx / 2;
        const top = cy - sizePx / 2;

        lens.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        lens.style.opacity = pointer.current.hide ? "0" : "1";

        // Viewport-sized layer aligned to the screen, scaled around the cursor
        zoom.style.width = `${window.innerWidth}px`;
        zoom.style.height = `${window.innerHeight}px`;
        zoom.style.left = `${-left}px`;
        zoom.style.top = `${-top}px`;
        zoom.style.transformOrigin = `${cx}px ${cy}px`;
        zoom.style.transform = `scale(${MAGNIFY})`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, [mode, sizePx]);

  if (mode !== "lens") return null;

  return (
    <div
      ref={lensRef}
      data-fluid-glass
      aria-hidden
      className={`pointer-events-none fixed top-0 left-0 z-[9998] will-change-transform ${className}`}
      style={{
        width: sizePx,
        height: sizePx,
        borderRadius: "50%",
        overflow: "hidden",
        border: "1.5px solid rgba(255, 255, 255, 0.65)",
        boxShadow:
          "inset 0 1px 10px rgba(255,255,255,0.35), inset 0 -2px 6px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.2)",
        background: "transparent",
        opacity: 0,
        transform: "translate3d(-400px, -400px, 0)",
        transition: "opacity 100ms ease-out",
        pointerEvents: "none",
      }}
    >
      {/* Magnified page content */}
      <div
        ref={zoomRef}
        className="pointer-events-none absolute"
        style={{ willChange: "transform" }}
      >
        <div ref={holderRef} className="pointer-events-none absolute inset-0" />
      </div>

      {/* Glass surface on top — white 20% + very light frost (text stays readable) */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: "rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.4)",
        }}
      />
    </div>
  );
}

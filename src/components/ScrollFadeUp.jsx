import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function collectTargets() {
  const targets = new Set();

  document.querySelectorAll("[data-fade-up]").forEach((el) => targets.add(el));

  document.querySelectorAll("main section").forEach((section) => {
    const children = [...section.children];
    if (children.length === 0) {
      targets.add(section);
      return;
    }

    children.forEach((child) => {
      // Skip fixed/absolute chrome that sits over the section
      if (child.tagName === "HEADER" || child.tagName === "FOOTER") return;
      // Decorative overlays (pillars, curtains) keep their own motion —
      // don't split left/right kids into staggered fade-ups.
      if (child.getAttribute("aria-hidden") === "true") return;

      const kids = [...child.children].filter(
        (k) => k.tagName !== "SCRIPT" && k.tagName !== "STYLE",
      );

      // Grids / stacks: animate each item so every block is seen
      if (kids.length >= 2) {
        kids.forEach((k) => targets.add(k));
      } else {
        targets.add(child);
      }
    });
  });

  return [...targets];
}

/**
 * Stronger site-wide scroll fade-up: each content block reveals as it
 * enters view, with a short sibling stagger so every piece is noticeable.
 * Home page on mobile/tablet skips this so scrolling stays normal.
 */
export default function ScrollFadeUp() {
  const { pathname } = useLocation();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isLandingMobile =
      pathname === "/" && window.matchMedia("(max-width: 1023px)").matches;

    // Landing mobile/tablet: no fade transforms (they fight normal scroll).
    if (isLandingMobile) return undefined;

    const nodes = collectTargets();

    if (reduce) {
      nodes.forEach((el) => el.classList.add("is-inview"));
      return undefined;
    }

    nodes.forEach((el) => el.classList.add("scroll-fade-up"));

    nodes.forEach((el) => {
      const siblings = [...(el.parentElement?.children ?? [])].filter((c) =>
        c.classList.contains("scroll-fade-up"),
      );
      const i = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = `${Math.min(i, 8) * 90}ms`;
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -10% 0px" },
    );

    nodes.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      nodes.forEach((el) => {
        el.style.transitionDelay = "";
      });
    };
  }, [pathname]);

  return null;
}

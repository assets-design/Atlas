/**
 * Mobile landing footer — Figma `609:94578` / `609:94579`
 * Hidden on desktop (≥1024) where the landing is a single non-scrolling viewport.
 */
export default function LandingFooter() {
  return (
    <footer className="shrink-0 px-[30px] pb-6 pt-5 font-didot text-[14px] leading-normal text-white min-[1024px]:hidden">
      <p className="m-0">Mystery Room — All rights reserved © 2026</p>
      <p className="m-0 mt-[15px]">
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
  );
}

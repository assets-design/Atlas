import { Link } from "react-router-dom";
import BookNowButton from "./BookNowButton.jsx";

/**
 * Landing header
 * Mobile: logo 132×34 @ left 30 / top 15; Book Now icon CTA top-right (<768)
 * Tablet+: text Book Now pill; Desktop (§3.4, §7.1): logo 216×56 @ left 120 / top 60
 */
export default function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 flex w-full shrink-0 items-center justify-between bg-transparent px-[30px] pt-[15px] pb-[15px] min-[1024px]:relative min-[1024px]:items-start min-[1024px]:px-[clamp(80px,6.25vw,120px)] min-[1024px]:pt-[clamp(24px,2.5vw,60px)] min-[1024px]:pb-0">
      <Link to="/" className="block shrink-0" aria-label="ATLAS Mystery & Escape Rooms — Home">
        <div className="relative h-[34px] w-[132px] overflow-hidden min-[1024px]:h-[clamp(32px,2.917vw,56px)] min-[1024px]:w-[clamp(124px,11.25vw,216px)]">
          <img
            src="/images/landing/logo-cropped.png"
            alt="ATLAS Mystery & Escape Rooms"
            className="absolute inset-0 size-full object-cover object-left"
            draggable={false}
          />
        </div>
      </Link>

      <BookNowButton />
    </header>
  );
}

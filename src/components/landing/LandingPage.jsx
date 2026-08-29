import LandingFooter from "./LandingFooter.jsx";
import LandingHeader from "./LandingHeader.jsx";
import LandingHero from "./LandingHero.jsx";
import FloatingContactCta from "../FloatingContactCta.jsx";
import RoomCard from "./RoomCard.jsx";

const ROOMS = [
  {
    id: "magician",
    title: "Magician Room",
    imageSrc: "/images/landing/magician-door.png",
    hoverImageSrc: "/images/landing/magician-door-hover.png",
    imageAlt: "Peephole view into the Magician Room",
    href: "/magician-room",
    titleFontClass: "font-maquire",
    titleSizeClass: "min-[1024px]:text-[clamp(22px,2.292vw,44px)]",
    buttonFontClass: "font-maquire",
    buttonLabelClassName: "min-[1024px]:text-[clamp(13px,1.146vw,22px)]",
  },
  {
    id: "president",
    title: "President Room",
    imageSrc: "/images/landing/president-door.png",
    hoverImageSrc: "/images/landing/president-door-hover.png",
    imageAlt: "Peephole view into the President Room",
    href: "/president-room",
    titleFontClass: "font-fira-extra-condensed",
    titleSizeClass: "min-[1024px]:text-[clamp(20px,1.979vw,38px)]",
    buttonFontClass: "font-jmh-typewriter",
    buttonLabelClassName: "min-[1024px]:text-[clamp(11px,0.938vw,18px)]",
  },
  {
    id: "mansion",
    title: "The Mansion",
    imageSrc: "/images/landing/mansion-door.png",
    hoverImageSrc: "/images/landing/mansion-door-hover.png",
    imageAlt: "Peephole view into The Mansion",
    href: "/the-mansion",
    titleFontClass: "font-palmore",
    titleSizeClass: "min-[1024px]:text-[clamp(22px,2.292vw,44px)]",
    buttonFontClass: "font-palmore",
    buttonLabelClassName: "min-[1024px]:text-[clamp(16px,1.458vw,28px)]",
  },
];

/**
 * Mystery Home Landing Page
 * Mobile/tablet: stacked doors + footer, normal document scroll (no snap / nested scroll)
 * Desktop: single viewport (no scroll) for 15"–24"
 */
export default function LandingPage() {
  return (
    <main
      data-landing-page
      className="relative min-h-dvh w-full overflow-x-hidden bg-black text-white min-[1024px]:h-dvh min-[1024px]:overflow-hidden"
    >
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[2560px] flex-col min-[1024px]:h-dvh min-[1024px]:min-h-0">
        <LandingHeader />
        <LandingHero />

        {/* Mobile/tablet: stacked doors. Desktop: 3 abutting columns fill leftover height. */}
        <div className="mt-[41px] grid w-full grid-cols-1 gap-0 min-[1024px]:mt-0 min-[1024px]:min-h-0 min-[1024px]:flex-1 min-[1024px]:grid-cols-3 min-[1024px]:grid-rows-1 min-[1024px]:pt-[clamp(8px,1vw,24px)]">
          {ROOMS.map((room) => (
            <RoomCard key={room.id} {...room} />
          ))}
        </div>

        <LandingFooter />
      </div>
      <FloatingContactCta />
    </main>
  );
}

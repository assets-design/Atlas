/**
 * Landing headline — Didot, centered
 * Mobile (Figma 609:94553): 44px, max-width 296, three visual lines
 * Desktop (§4.2, §7.1): 74px fluid clamp
 */
export default function LandingHero() {
  return (
    <h1 className="mx-auto mt-[30px] max-w-[296px] shrink-0 text-center font-didot text-[clamp(36px,10.28vw,44px)] leading-[normal] text-white min-[1024px]:mt-[clamp(12px,1.5vw,44px)] min-[1024px]:max-w-[90%] min-[1024px]:text-[clamp(36px,3.854vw,74px)] min-[1024px]:leading-[1.15]">
      Three Doors. Three Stories.
      <br />
      One Way Out.
    </h1>
  );
}

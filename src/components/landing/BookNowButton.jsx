/**
 * Solid yellow pill — Landing “Book Now” (§6.2)
 * Phone (<768): icon-only circular CTA
 * Tablet/desktop (≥768): text pill (unchanged)
 */
export default function BookNowButton({
  href = "https://app.theories.consulting/book",
  className = "",
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Book Now"
      className={[
        "book-now-btn relative isolate inline-flex items-center justify-center overflow-hidden",
        "h-[38px] w-[38px] rounded-full border border-solid border-contact-yellow bg-contact-yellow",
        "font-dm-sans text-[15px] leading-normal text-black text-center no-underline",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-contact-yellow",
        "min-[768px]:h-[38px] min-[768px]:w-[155px] min-[768px]:rounded-[50px]",
        "min-[1024px]:h-[clamp(39px,3.073vw,59px)] min-[1024px]:w-[clamp(155px,12.083vw,232px)] min-[1024px]:text-[clamp(15px,1.146vw,22px)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        className="relative z-10 size-[18px] shrink-0 min-[768px]:hidden"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="5"
          width="18"
          height="16"
          rx="2"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M3 10h18M8 3v4M16 3v4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="relative z-10 hidden min-[768px]:inline">Book Now</span>
    </a>
  );
}

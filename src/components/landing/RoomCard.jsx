import { Link } from "react-router-dom";
import EnterRoomButton from "./EnterRoomButton.jsx";

/**
 * Landing door panel — full-bleed images (no circular clip).
 * Hover: no delay; slow shared center zoom + crossfade to hover image.
 */
export default function RoomCard({
  title,
  imageSrc,
  hoverImageSrc,
  imageAlt,
  href,
  titleFontClass,
  titleSizeClass,
  buttonFontClass,
  buttonLabelClassName,
}) {
  const fade =
    "absolute inset-0 size-full select-none object-cover object-center transition-opacity duration-[2000ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity] motion-reduce:transition-none";

  return (
    <Link
      to={href}
      aria-label={`Enter ${title}`}
      className="group relative aspect-[434/407] w-full cursor-pointer overflow-hidden bg-black no-underline min-[1024px]:aspect-auto min-[1024px]:h-full min-[1024px]:min-h-0"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 origin-center transition-transform duration-[2000ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-[1.18]">
          <img
            src={imageSrc}
            alt={imageAlt}
            className={`${fade} [@media(hover:hover)]:group-hover:opacity-0`}
            draggable={false}
            loading="eager"
            decoding="async"
          />
          {hoverImageSrc ? (
            <img
              src={hoverImageSrc}
              alt=""
              aria-hidden="true"
              className={`${fade} opacity-0 [@media(hover:hover)]:group-hover:opacity-100`}
              draggable={false}
              loading="eager"
              decoding="async"
            />
          ) : null}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[15px] z-10 flex flex-col items-center gap-[7px] min-[1024px]:bottom-[clamp(12px,1.56vw,30px)] min-[1024px]:gap-[clamp(12px,1.5vw,36px)]">
        <h2
          className={[
            "text-center leading-normal whitespace-nowrap text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] max-[1023px]:text-[34px]",
            titleFontClass,
            titleSizeClass,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {title}
        </h2>
        <EnterRoomButton
          fontClass={buttonFontClass}
          labelClassName={buttonLabelClassName}
        />
      </div>
    </Link>
  );
}

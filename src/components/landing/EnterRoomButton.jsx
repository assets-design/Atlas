/**
 * Outline pill CTA — Landing “Enter Room” (§6.1)
 * Visual-only: RoomCard wraps the whole panel in a Link (avoids nested interactive elements)
 * Rotating purple border beam (glass fill) — fonts/sizes unchanged from room props.
 */
export default function EnterRoomButton({
  fontClass,
  labelClassName = "",
  className = "",
}) {
  const labelClasses = [
    "enter-room-btn__label",
    "relative z-[1] inline-flex h-full w-full items-center justify-center",
    "rounded-[inherit] px-4",
    "text-center text-[14px] leading-normal text-white",
    "min-[1024px]:px-0",
    fontClass,
    labelClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const shellClasses = [
    "enter-room-btn",
    "relative isolate inline-flex items-center justify-center overflow-hidden",
    "h-[38px] min-w-[98px]",
    "rounded-[50px]",
    "transition-opacity [@media(hover:hover)]:group-hover:opacity-95",
    "min-[1024px]:h-[clamp(39px,3.073vw,59px)] min-[1024px]:min-w-0 min-[1024px]:w-[clamp(119px,9.271vw,178px)]",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span aria-hidden="true" className={shellClasses}>
      <span className="enter-room-btn__beam" />
      <span className={labelClasses}>Enter Room</span>
    </span>
  );
}

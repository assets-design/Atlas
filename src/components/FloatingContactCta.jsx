import { useEffect, useRef, useState } from "react";

const BOOK_URL = "https://app.theories.consulting/book";
const CALL_TEL = "+917894561230";

const glassBtn =
  "flex items-center justify-center rounded-full border border-white/30 bg-[rgba(104,104,104,0.28)] text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[rgba(120,120,120,0.38)]";

function BookIcon({ className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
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
  );
}

function PhoneIcon({ className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M6.6 3.2c.5-.5 1.3-.6 1.9-.3l2.2 1.1c.6.3.9 1 .8 1.7l-.4 2.4a1.6 1.6 0 0 1-.9 1.2l-1.1.5a12.3 12.3 0 0 0 5.7 5.7l.5-1.1c.3-.5.8-.8 1.3-.9l2.4-.4c.7-.1 1.4.2 1.7.8l1.1 2.2c.3.6.2 1.4-.3 1.9l-1.3 1.3c-.5.5-1.2.7-1.9.6-3.7-.6-7.2-2.7-9.9-5.4S4.3 9.2 3.7 5.5c-.1-.7.1-1.4.6-1.9L6.6 3.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon({ className = "size-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M6 6L18 18M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Bottom-right glass speed dial (home + room pages).
 * Closed: book icon. Open: close (X) + book link + call link.
 */
export default function FloatingContactCta() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="fixed right-[16px] bottom-[16px] z-[70] flex flex-col items-center gap-3 min-[768px]:right-[24px] min-[768px]:bottom-[24px] min-[1024px]:hidden"
    >
      <div
        className={`flex flex-col items-center gap-3 transition-all duration-300 ease-out ${
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
        aria-hidden={!open}
      >
        <a
          href={BOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={open ? 0 : -1}
          aria-label="Book Your Room Now"
          onClick={() => setOpen(false)}
          className={`${glassBtn} size-[48px] min-[1024px]:size-[56px]`}
        >
          <BookIcon className="size-5 min-[1024px]:size-6" />
        </a>
        <a
          href={`tel:${CALL_TEL}`}
          tabIndex={open ? 0 : -1}
          aria-label="Call Us"
          onClick={() => setOpen(false)}
          className={`${glassBtn} size-[48px] min-[1024px]:size-[56px]`}
        >
          <PhoneIcon className="size-5 min-[1024px]:size-6" />
        </a>
      </div>

      <button
        type="button"
        aria-label={open ? "Close contact menu" : "Open contact menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`${glassBtn} size-[56px] min-[1024px]:size-[64px]`}
      >
        {open ? (
          <CloseIcon className="size-6 min-[1024px]:size-7" />
        ) : (
          <BookIcon className="size-6 min-[1024px]:size-7" />
        )}
      </button>
    </div>
  );
}

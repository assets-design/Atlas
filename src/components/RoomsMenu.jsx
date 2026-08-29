import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const MENU_ROOMS = [
  {
    label: "Magician Room",
    to: "/magician-room",
    image: "/menu-magician.jpg",
    imageAlt: "Magician Room scene",
    fontClass: "font-maquire text-[clamp(14px,1.15vw,22px)]",
    activeClass: "border border-magician-purple bg-magician-purple text-white",
    hoverClass:
      "border border-white bg-transparent text-white group-hover:border-magician-purple group-hover:bg-magician-purple group-hover:text-white",
  },
  {
    label: "President Room",
    to: "/president-room",
    image: "/menu-president.jpg",
    imageAlt: "President Room scene",
    fontClass: "font-jmh-typewriter text-[clamp(12px,0.9vw,16px)]",
    activeClass: "border border-president-yellow bg-president-yellow text-white",
    hoverClass:
      "border border-white bg-transparent text-white group-hover:border-president-yellow group-hover:bg-president-yellow group-hover:text-white",
  },
  {
    label: "The Mansion",
    to: "/the-mansion",
    image: "/menu-mansion.jpg",
    imageAlt: "The Mansion scene",
    fontClass: "font-palmore text-[clamp(14px,1.15vw,22px)]",
    activeClass: "border border-mansion-gold bg-mansion-gold text-white",
    hoverClass:
      "border border-white bg-transparent text-white group-hover:border-mansion-gold group-hover:bg-mansion-gold group-hover:text-white",
  },
];

function MenuIcon({ className = "h-[15px] w-[24px]" }) {
  return (
    <svg
      viewBox="0 0 25.5 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M0 0H25.5V2.83333H0V0ZM0 7.08333H25.5V9.91667H0V7.08333ZM0 14.1667H25.5V17H0V14.1667Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CloseIcon({ className = "h-[15px] w-[15px]" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M2 2L14 14M14 2L2 14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Shared rooms menu (Figma `2042:87659`).
 * Active room CTA uses that page’s color; others fill on hover only.
 * Mobile: page scroll locked, menu scrolls, stronger blur.
 * Tablet + desktop: scroll/wheel closes menu.
 */
export default function RoomsMenu() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [panelIn, setPanelIn] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setPanelIn(true));
      });
      return () => cancelAnimationFrame(id);
    }
    setPanelIn(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const mobileMq = window.matchMedia("(max-width: 767px)");

    if (mobileMq.matches) {
      const { body, documentElement } = document;
      const prevBody = body.style.overflow;
      const prevHtml = documentElement.style.overflow;
      body.style.overflow = "hidden";
      documentElement.style.overflow = "hidden";
      return () => {
        body.style.overflow = prevBody;
        documentElement.style.overflow = prevHtml;
      };
    }

    const closeOnScroll = () => setOpen(false);
    window.addEventListener("wheel", closeOnScroll, { passive: true });
    window.addEventListener("touchmove", closeOnScroll, { passive: true });
    window.addEventListener("scroll", closeOnScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", closeOnScroll);
      window.removeEventListener("touchmove", closeOnScroll);
      window.removeEventListener("scroll", closeOnScroll);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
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

  const ctaClass = (room, active) =>
    `h-[36px] w-[min(100%,170px)] max-w-[190px] items-center justify-center rounded-[50px] px-3 text-center leading-none transition-colors duration-300 min-[768px]:h-[43px] min-[768px]:w-full ${
      room.fontClass
    } ${active ? room.activeClass : room.hoverClass}`;

  return (
    <div ref={menuRef} className="relative z-40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu"
        aria-expanded={open}
        className="relative z-50 inline-flex h-[40px] w-[120px] items-center justify-center gap-2 rounded-[50px] border border-white/60 bg-white/10 px-4 font-jmh-typewriter text-[14px] text-white backdrop-blur-md transition-colors hover:bg-white/15 min-[768px]:h-[48px] min-[768px]:w-[136px] min-[768px]:text-[18px] min-[1024px]:h-[clamp(44px,3.438vw,66px)] min-[1024px]:w-[clamp(120px,7.97vw,153px)] min-[1024px]:gap-3 min-[1024px]:text-[clamp(16px,1.146vw,22px)]"
      >
        <span>Menu</span>
        {open ? (
          <CloseIcon className="h-[12px] w-[12px] min-[1024px]:h-[15px] min-[1024px]:w-[15px]" />
        ) : (
          <MenuIcon className="h-[12px] w-[18px] min-[1024px]:h-[15px] min-[1024px]:w-[24px]" />
        )}
      </button>

      {mounted && (
        <div
          aria-hidden
          className={`fixed inset-0 z-30 transition-opacity duration-[1400ms] ease-in-out min-[1024px]:hidden ${
            panelIn ? "opacity-100" : "opacity-0"
          } bg-black/50 backdrop-blur-md max-[767px]:bg-black/70 max-[767px]:backdrop-blur-2xl`}
          onClick={() => setOpen(false)}
        />
      )}

      {mounted && (
        <div
          className={`fixed top-[70px] right-[8px] z-40 w-[min(calc(100vw-16px),819px)] max-h-[calc(100svh-70px)] will-change-transform transition-transform duration-[1400ms] ease-in-out min-[768px]:top-[68px] min-[768px]:right-[16px] min-[768px]:max-h-[calc(100dvh-68px)] min-[1024px]:top-[clamp(80px,6.5vw,110px)] min-[1024px]:right-[clamp(24px,6.25vw,120px)] min-[1024px]:max-h-none ${
            panelIn ? "translate-x-0" : "translate-x-[calc(100%+100px)]"
          } ${open ? "pointer-events-auto" : "pointer-events-none"}`}
          aria-hidden={!open}
          onTransitionEnd={(e) => {
            if (e.target !== e.currentTarget) return;
            if (!open) setMounted(false);
          }}
        >
          <div className="max-h-[calc(100svh-70px)] w-full overflow-x-hidden overflow-y-auto overscroll-contain rounded-none border border-white/20 bg-white/10 px-5 py-3 shadow-xl backdrop-blur-md max-[767px]:box-border max-[767px]:h-[calc(100svh-70px)] max-[767px]:overflow-hidden max-[767px]:px-3 max-[767px]:py-1.5 min-[768px]:max-h-[calc(100dvh-68px)] min-[768px]:overflow-visible min-[768px]:px-3 min-[768px]:py-4 min-[1024px]:max-h-none min-[1024px]:overflow-visible min-[1024px]:p-[30px]">
            <nav
              aria-label="Rooms"
              className="grid grid-cols-1 gap-5 max-[767px]:h-full max-[767px]:min-h-0 max-[767px]:grid-rows-3 max-[767px]:gap-1 min-[768px]:grid-cols-3 min-[768px]:gap-3 min-[1024px]:gap-6"
            >
              {MENU_ROOMS.map((room) => {
                const active = pathname === room.to;
                return (
                  <Link
                    key={room.to}
                    to={room.to}
                    onClick={() => setOpen(false)}
                    tabIndex={open ? 0 : -1}
                    className="group flex min-h-0 flex-col items-center gap-2.5 no-underline max-[767px]:h-full max-[767px]:gap-0 min-[1024px]:gap-3"
                  >
                    <div className="relative aspect-[233/188] w-full max-w-none overflow-hidden rounded-[8px] max-[767px]:aspect-auto max-[767px]:h-full max-[767px]:min-h-0">
                      <img
                        src={room.image}
                        alt={room.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        draggable={false}
                      />
                      {/* Mobile: dark overlay for CTA legibility */}
                      <div
                        className="pointer-events-none absolute inset-0 z-[1] bg-black/20 min-[768px]:hidden"
                        aria-hidden
                      />
                      {/* Mobile: CTA centered on image */}
                      <span
                        className={`absolute left-1/2 top-1/2 z-10 inline-flex -translate-x-1/2 -translate-y-1/2 min-[768px]:hidden ${ctaClass(room, active)}`}
                      >
                        {room.label}
                      </span>
                    </div>
                    {/* Tablet + desktop: CTA below image */}
                    <span
                      className={`hidden min-[768px]:inline-flex ${ctaClass(room, active)}`}
                    >
                      {room.label}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}

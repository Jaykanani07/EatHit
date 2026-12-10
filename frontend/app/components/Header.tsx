"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { CONTACT_EMAIL, INSTAGRAM_URL } from "../site";

const NAV_ACTIVE =
  "relative py-1 text-[#2B1810] font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-[#C33130] cursor-pointer hover:text-[#C33130] transition-colors";
const NAV_IDLE = "py-1 text-[#2B1810]/80 hover:text-[#C33130] transition-colors cursor-pointer";

/* Mobile menu: a full-screen red panel that grows as a circle out of the menu button. */
const EASE = "cubic-bezier(0.77, 0, 0.175, 1)";
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

export default function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const onProducts = pathname === "/product" || pathname === "/products";
  const onContact = pathname === "/contact" || pathname === "/contact-us";

  const [menuOpen, setMenuOpen] = useState(false);
  const [origin, setOrigin] = useState({ x: "calc(100% - 40px)", y: "36px" });
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const links = [
    { href: "/", label: "Home", active: onHome },
    { href: "/products", label: "Products", active: onProducts },
    { href: "/contact", label: "Contact Us", active: onContact },
  ];

  const toggleMenu = () => {
    const r = buttonRef.current?.getBoundingClientRect();
    if (r) setOrigin({ x: `${r.left + r.width / 2}px`, y: `${r.top + r.height / 2}px` });
    setMenuOpen((o) => !o);
  };

  // While open: lock page scroll, close on Escape, keep Tab inside the menu,
  // and close if the screen grows to the desktop layout.
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current || !buttonRef.current) return;
      const items = [buttonRef.current, ...panelRef.current.querySelectorAll<HTMLElement>("a")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => desktop.matches && setMenuOpen(false);

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      root.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  const scrollHomeToTop = (e: React.MouseEvent) => {
    setMenuOpen(false);
    if (!onHome) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const at = `${origin.x} ${origin.y}`;

  return (
    <header className="absolute top-0 inset-x-0 z-50 w-full bg-transparent pointer-events-auto select-none">
      {/* Exact fixed location container matching hero top overlay */}
      <div className="relative max-w-7xl mx-auto pt-3 sm:pt-4 pb-3 sm:pb-4 px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Official EatHit Brand Circular Logo */}
        <div className="relative z-10 flex items-center">
          <Link
            href="/"
            onClick={scrollHomeToTop}
            className="flex items-center gap-2 group cursor-pointer"
            aria-label="EatHit Home"
          >
            <div className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-full overflow-hidden shadow-md border-2 border-[#EAB308]/60 group-hover:scale-105 transition-transform bg-[#105E34]">
              <Image
                src="/images/eathit-logo.jpg"
                alt="EatHit Official Logo"
                fill
                priority
                sizes="52px"
                className="object-cover"
              />
            </div>
          </Link>
        </div>

        {/* Center: Navigation Links (tablet and up) */}
        <nav
          aria-label="Main"
          className="hidden md:flex items-center justify-center gap-8 whitespace-nowrap text-sm font-semibold text-[#2B1810]"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={l.href === "/" ? scrollHomeToTop : undefined}
              aria-current={l.active ? "page" : undefined}
              className={l.active ? NAV_ACTIVE : NAV_IDLE}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Right Spacer for Symmetrical Nav Centering */}
        <div className="w-12 h-12 sm:w-13 sm:h-13 pointer-events-none hidden md:block" aria-hidden="true" />

        {/* Mobile: menu button (turns cream with a red X while the menu is open) */}
        <button
          ref={buttonRef}
          type="button"
          onClick={toggleMenu}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className={`md:hidden relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 border-[#EAB308]/60 shadow-md active:scale-95 transition-colors duration-300 ${
            menuOpen ? "bg-[#FBF8F3] text-[#C33130]" : "bg-[#C33130] text-[#FBF8F3] hover:bg-[#A8282A]"
          }`}
        >
          <Menu
            className={`absolute w-6 h-6 transition-all duration-300 motion-reduce:transition-none ${menuOpen ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
            strokeWidth={2.5}
            aria-hidden="true"
          />
          <X
            className={`absolute w-6 h-6 transition-all duration-300 motion-reduce:transition-none ${menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`}
            strokeWidth={2.5}
            aria-hidden="true"
          />
        </button>

        {/* Mobile: full-screen menu */}
        <div
          ref={panelRef}
          id="mobile-menu"
          inert={!menuOpen}
          aria-hidden={!menuOpen}
          className="md:hidden fixed inset-0 flex flex-col justify-center bg-[#C33130] px-7 pb-10 pt-28 text-[#FBF8F3] motion-reduce:!transition-none"
          style={{
            clipPath: menuOpen ? `circle(150% at ${at})` : `circle(0px at ${at})`,
            visibility: menuOpen ? "visible" : "hidden",
            transition: menuOpen
              ? `clip-path 0.65s ${EASE}, visibility 0s`
              : `clip-path 0.5s ${EASE}, visibility 0s linear 0.5s`,
          }}
        >
          <nav aria-label="Main">
            <ul className="m-0 list-none p-0">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <Link
                    href={l.href}
                    onClick={l.href === "/" ? scrollHomeToTop : () => setMenuOpen(false)}
                    aria-current={l.active ? "page" : undefined}
                    className={`block py-1 font-krisha text-[clamp(3.5rem,17vw,6rem)] uppercase leading-[0.95] no-underline motion-reduce:!transition-none ${
                      l.active ? "text-[#EAB308]" : "text-[#FBF8F3] active:text-[#EAB308]"
                    }`}
                    style={{
                      opacity: menuOpen ? 1 : 0,
                      transform: menuOpen ? "none" : "translateY(60%)",
                      transition: `transform 0.6s ${SPRING}, opacity 0.3s`,
                      transitionDelay: menuOpen ? `${0.15 + i * 0.07}s` : "0s",
                    }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p
            className="m-0 mt-10 text-sm font-semibold motion-reduce:!transition-none"
            style={{
              opacity: menuOpen ? 0.85 : 0,
              transition: "opacity 0.4s",
              transitionDelay: menuOpen ? `${0.15 + links.length * 0.07}s` : "0s",
            }}
          >
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-inherit no-underline hover:underline">
              {CONTACT_EMAIL}
            </a>
            <span aria-hidden="true"> · </span>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="text-inherit no-underline hover:underline">
              Instagram<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </header>
  );
}

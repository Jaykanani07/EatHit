"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_ACTIVE =
  "relative py-1 text-[#2B1810] font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-[#C33130] cursor-pointer hover:text-[#C33130] transition-colors";
const NAV_IDLE = "py-1 text-[#2B1810]/80 hover:text-[#C33130] transition-colors cursor-pointer";

const MENU_ITEM =
  "block px-5 py-3.5 text-base font-semibold border-b border-[#2B1810]/10 last:border-b-0 transition-colors";
const MENU_ACTIVE = `${MENU_ITEM} text-[#C33130] bg-[#C33130]/5`;
const MENU_IDLE = `${MENU_ITEM} text-[#2B1810] hover:bg-[#2B1810]/5 hover:text-[#C33130]`;

export default function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const onProducts = pathname === "/product" || pathname === "/products";
  const onContact = pathname === "/contact" || pathname === "/contact-us";

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const links = [
    { href: "/", label: "Home", active: onHome },
    { href: "/products", label: "Products", active: onProducts },
    { href: "/contact", label: "Contact Us", active: onContact },
  ];

  // Close the mobile menu on outside tap and Escape (links close it on click).
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !buttonRef.current?.contains(t)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const scrollHomeToTop = (e: React.MouseEvent) => {
    setMenuOpen(false);
    if (!onHome) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="absolute top-0 inset-x-0 z-50 w-full bg-transparent pointer-events-auto select-none">
      {/* Exact fixed location container matching hero top overlay */}
      <div className="relative max-w-7xl mx-auto pt-3 sm:pt-4 pb-3 sm:pb-4 px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Official EatHit Brand Circular Logo */}
        <div className="flex items-center">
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

        {/* Mobile: three-dot menu button */}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="md:hidden flex items-center justify-center w-12 h-12 rounded-full bg-[#C33130] border-2 border-[#EAB308]/60 shadow-md text-[#FBF8F3] hover:bg-[#A8282A] active:scale-95 transition"
        >
          {menuOpen ? <X className="w-6 h-6" strokeWidth={2.5} /> : <Menu className="w-6 h-6" strokeWidth={2.5} />}
        </button>

        {/* Mobile: dropdown menu */}
        {menuOpen && (
          <div
            ref={menuRef}
            id="mobile-menu"
            className="md:hidden absolute right-4 top-full -mt-1 w-52 max-w-[calc(100vw-2rem)] rounded-2xl overflow-hidden bg-[#FBF8F3] border-2 border-[#EAB308]/60 shadow-xl animate-fadeIn origin-top-right"
          >
            <nav aria-label="Main">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={l.href === "/" ? scrollHomeToTop : () => setMenuOpen(false)}
                  aria-current={l.active ? "page" : undefined}
                  className={l.active ? MENU_ACTIVE : MENU_IDLE}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

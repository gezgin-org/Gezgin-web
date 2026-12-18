"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { GezginLogo } from "@/components/ui/GezginLogo";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/collection", label: "Collection" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ announcement }: { announcement?: string }) {
  const pathname = usePathname();
  const { totalItems, openCart, openSearch } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!announcement) return;
    function checkOverflow() {
      const container = barRef.current;
      const text = textRef.current;
      if (!container || !text) return;
      // Only enable marquee on mobile (< 768px) when text overflows
      const isMobile = window.innerWidth < 768;
      setIsOverflowing(isMobile && text.scrollWidth > container.clientWidth - 16);
    }
    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [announcement]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [mobileOpen]);

  const isHome = pathname === "/";

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-300",
          scrolled || !isHome
            ? "bg-navy-950/95 shadow-lg shadow-black/25 backdrop-blur-md border-b border-gold-400/15"
            : "bg-gradient-to-b from-navy-950/85 via-navy-950/40 to-transparent"
        )}
      >
        {announcement && !scrolled && (
          <div
            ref={barRef}
            className="relative overflow-hidden border-b border-gold-400/15 bg-navy-950/95 py-1.5 text-[10px] tracking-[0.2em] text-gold-300/90 uppercase sm:text-[11px] sm:tracking-[0.22em]"
          >
            {/* Hidden measurement span */}
            <span
              ref={textRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute whitespace-nowrap px-4"
            >
              {announcement}
            </span>

            {isOverflowing ? (
              <div className="animate-marquee whitespace-nowrap">
                <span className="px-8">{announcement}</span>
                <span className="px-8" aria-hidden="true">
                  {announcement}
                </span>
              </div>
            ) : (
              <p className="px-4 text-center whitespace-nowrap">
                {announcement}
              </p>
            )}
          </div>
        )}

        <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:px-6 md:h-20 lg:px-10">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center text-ivory-50 transition hover:text-gold-300 md:hidden cursor-pointer"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Logo (left on desktop, centered on mobile like reference) */}
          <Link
            href="/"
            className="transition-opacity hover:opacity-90"
            aria-label="GEZGIN Home"
          >
            <GezginLogo size="sm" variant="light" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-10 md:flex"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-1.5 text-[13px] font-medium tracking-[0.14em] transition-colors",
                    active
                      ? "text-ivory-50"
                      : "text-ivory-200/75 hover:text-gold-300"
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gold-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search fragrances"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-ivory-100 transition hover:bg-white/10 hover:text-gold-300 sm:flex cursor-pointer"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ivory-100 transition hover:bg-white/10 hover:text-gold-300 cursor-pointer"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.6} />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-navy-950">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden overscroll-none">
          <div
            className="fixed inset-0 touch-none bg-navy-950/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col border-r border-gold-400/20 bg-navy-950 p-6 text-ivory-50 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gold-400/15 pb-5">
              <GezginLogo size="sm" variant="light" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-sm p-1.5 text-ivory-200/75 hover:bg-white/10 hover:text-gold-300 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-sm px-3 py-3 font-display text-sm tracking-[0.2em] uppercase transition",
                      active
                        ? "bg-gold-400/15 text-gold-300 border-l-2 border-gold-400"
                        : "text-ivory-200/80 hover:bg-white/5 hover:text-ivory-50"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-gold-400/15 pt-6">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openSearch();
                }}
                className="flex w-full items-center gap-3 rounded-sm border border-gold-400/25 px-4 py-2.5 text-xs tracking-[0.16em] text-ivory-100 uppercase transition hover:border-gold-400 cursor-pointer"
              >
                <Search className="h-4 w-4 text-gold-400" />
                Search Fragrances
              </button>
            </div>

            <div className="mt-auto border-t border-gold-400/15 pt-5 text-xs text-ivory-200/50">
              <p className="font-serif italic text-gold-300/80">
                Discover the essence of elegance.
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

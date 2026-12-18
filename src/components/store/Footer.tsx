"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { GezginLogo } from "@/components/ui/GezginLogo";
import { cn } from "@/lib/utils";
import type { ContactSettings } from "@/types";

type FooterSectionKey = "maison" | "trio" | "atelier";

export function Footer({ contact }: { contact: ContactSettings }) {
  const [openSection, setOpenSection] = useState<FooterSectionKey | null>(null);

  function toggleSection(key: FooterSectionKey) {
    setOpenSection((prev) => (prev === key ? null : key));
  }

  return (
    <footer className="border-t border-gold-400/20 bg-navy-950 text-ivory-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-12 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4 pb-4 md:pb-0">
            <GezginLogo size="md" variant="light" className="items-start" />
            <p className="max-w-xs text-sm leading-relaxed text-ivory-200/65">
              {contact.footerNote}
            </p>
            {contact.instagramUrl && (
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs tracking-[0.18em] text-gold-300 uppercase transition hover:text-gold-400"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                Follow @GEZGIN
              </a>
            )}
          </div>

          {/* Maison (Dropdown on mobile, open on desktop) */}
          <div className="border-t border-gold-400/15 pt-4 md:border-none md:pt-0">
            <button
              type="button"
              onClick={() => toggleSection("maison")}
              aria-expanded={openSection === "maison"}
              className="flex w-full items-center justify-between text-left md:pointer-events-none cursor-pointer"
            >
              <h4 className="font-display text-xs font-semibold tracking-[0.24em] text-gold-300 uppercase">
                Quick Links
              </h4>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-gold-400 transition-transform duration-200 md:hidden",
                  openSection === "maison" && "rotate-180"
                )}
              />
            </button>
            <ul
              className={cn(
                "space-y-3 overflow-hidden text-sm text-ivory-200/75 transition-all md:mt-5 md:block",
                openSection === "maison" ? "mt-4 block" : "hidden"
              )}
            >
              <li>
                <Link href="/" className="transition hover:text-gold-300">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/collection"
                  className="transition hover:text-gold-300"
                >
                  The Collection
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition hover:text-gold-300">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/charity" className="transition hover:text-gold-300">
                  10% to Charity
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-gold-300"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Signature Trio (Dropdown on mobile, open on desktop) */}
          <div className="border-t border-gold-400/15 pt-4 md:border-none md:pt-0">
            <button
              type="button"
              onClick={() => toggleSection("trio")}
              aria-expanded={openSection === "trio"}
              className="flex w-full items-center justify-between text-left md:pointer-events-none cursor-pointer"
            >
              <h4 className="font-display text-xs font-semibold tracking-[0.24em] text-gold-300 uppercase">
                Signature Scents
              </h4>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-gold-400 transition-transform duration-200 md:hidden",
                  openSection === "trio" && "rotate-180"
                )}
              />
            </button>
            <ul
              className={cn(
                "space-y-3 overflow-hidden text-sm text-ivory-200/75 transition-all md:mt-5 md:block",
                openSection === "trio" ? "mt-4 block" : "hidden"
              )}
            >
              <li>
                <Link
                  href="/shop/razmir"
                  className="transition hover:text-gold-300"
                >
                  RAZMIR — The bold expression
                </Link>
              </li>
              <li>
                <Link
                  href="/shop/halmia"
                  className="transition hover:text-gold-300"
                >
                  HALMIA — The golden elegance
                </Link>
              </li>
              <li>
                <Link
                  href="/shop/gezel"
                  className="transition hover:text-gold-300"
                >
                  GEZEL — The timeless presence
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Us (Dropdown on mobile, open on desktop) */}
          <div className="border-t border-gold-400/15 pt-4 md:border-none md:pt-0">
            <button
              type="button"
              onClick={() => toggleSection("atelier")}
              aria-expanded={openSection === "atelier"}
              className="flex w-full items-center justify-between text-left md:pointer-events-none cursor-pointer"
            >
              <h4 className="font-display text-xs font-semibold tracking-[0.24em] text-gold-300 uppercase">
                Contact Us
              </h4>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-gold-400 transition-transform duration-200 md:hidden",
                  openSection === "atelier" && "rotate-180"
                )}
              />
            </button>
            <ul
              className={cn(
                "space-y-3 overflow-hidden text-sm text-ivory-200/75 transition-all md:mt-5 md:block",
                openSection === "atelier" ? "mt-4 block" : "hidden"
              )}
            >
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <span>{contact.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <span>{contact.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="my-8 h-px w-full gold-hairline opacity-40 md:my-10" />

        <div className="text-center text-xs text-ivory-200/55">
          <p>
            © {new Date().getFullYear()} {contact.brandName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

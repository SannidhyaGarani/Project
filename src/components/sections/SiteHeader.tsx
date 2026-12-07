"use client";

import React, { useEffect, useState } from "react";
import { Eye, Phone, ArrowUpRight, Instagram } from "lucide-react";
import { siteContent } from "@/content/site";

interface SiteHeaderProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

export function SiteHeader({
  reducedMotion,
  onToggleReducedMotion,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-shadow duration-300 ${
        scrolled
          ? "bg-[#faf8f2]/97 shadow-[0_8px_30px_rgba(19,42,30,0.06)] backdrop-blur-lg"
          : "bg-[#faf8f2]/90 backdrop-blur-md"
      }`}
    >
      {/* Subtle Architectural Top Ribbon (Tablet & Desktop) */}
      <div className="hidden border-b border-[#c5a55a]/30 bg-[#132a1e] text-[#faf8f2] md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-[11px] lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-medium tracking-[0.16em] text-[#b7d69c] uppercase">
              {siteContent.brand.subTagline}
            </span>
            <span aria-hidden="true" className="h-2.5 w-px bg-[#c5a55a]/50" />
            <span className="text-[#ddebd0]">{siteContent.brand.tagline}</span>
          </div>

          <div className="flex items-center gap-4">
            {siteContent.brand.contact.phones.map((phone) => (
              <a
                key={phone.display}
                href={phone.href}
                className="inline-flex items-center gap-1.5 text-[#faf8f2] transition hover:text-[#b7d69c]"
              >
                <Phone className="h-3 w-3 text-[#c5a55a]" aria-hidden="true" />
                <span>{phone.display}</span>
              </a>
            ))}
            <span aria-hidden="true" className="h-2.5 w-px bg-[#c5a55a]/50" />
            <a
              href={siteContent.brand.contact.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#ddebd0] transition hover:text-[#faf8f2]"
            >
              <Instagram className="h-3 w-3 text-[#c5a55a]" aria-hidden="true" />
              <span>{siteContent.brand.contact.instagram.handle}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Editorial Navigation Bar */}
      <div className="border-b border-[#c5a55a]/35">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 sm:px-6 sm:py-2.5 lg:px-8">
          {/* Supplied Logo Slot (never redrawn) */}
          <a
            href="#top"
            className="flex shrink-0 items-center rounded-md py-0.5 focus-visible:outline-[#2d6a4f]"
            aria-label={`${siteContent.brand.name} home`}
          >
            <img
              src={siteContent.brand.logo.src}
              alt={siteContent.brand.logo.alt}
              width={72}
              height={72}
              className="h-14 w-auto object-contain mix-blend-multiply sm:h-16"
            />
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex xl:gap-8"
          >
            {siteContent.navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="relative py-1 text-[13px] font-medium tracking-wide text-[#132a1e] transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#c5a55a] after:transition-all after:duration-300 hover:text-[#2d6a4f] hover:after:w-full"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Actions (Desktop/Tablet text controls; Mobile shows clean menu trigger only) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
              title={
                reducedMotion
                  ? "Disable reduced motion"
                  : "Enable reduced motion"
              }
              className="hidden items-center gap-1.5 rounded-full border border-[#c5a55a]/50 bg-[#f4f0e6] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#132a1e] transition hover:border-[#2d6a4f] lg:inline-flex"
            >
              <Eye className="h-3.5 w-3.5 text-[#2d6a4f]" aria-hidden="true" />
              <span>
                {reducedMotion ? "Motion: Reduced" : "Motion: Smooth"}
              </span>
            </button>

            <a
              href="#enquiry"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[#132a1e] bg-[#132a1e] px-5 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#faf8f2] uppercase shadow-2xs transition hover:border-[#c5a55a] hover:bg-[#1c3f2e] lg:inline-flex"
            >
              <span>Get a Quote</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#c5a55a]"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#c5a55a]/55 bg-[#faf8f2] text-[#132a1e] shadow-2xs transition hover:bg-[#e8eee3] lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <span className="sr-only">{mobileOpen ? "Close" : "Menu"}</span>
              <div
                className="flex w-4 flex-col items-end gap-1.5"
                aria-hidden="true"
              >
                <span
                  className={`h-[1.5px] bg-[#132a1e] transition-all duration-200 ${
                    mobileOpen ? "w-4 translate-y-[3.5px] rotate-45" : "w-4"
                  }`}
                />
                <span
                  className={`h-[1.5px] bg-[#132a1e] transition-all duration-200 ${
                    mobileOpen ? "w-4 -translate-y-[3.5px] -rotate-45" : "w-2.5"
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Mobile Menu Sheet */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-b border-[#c5a55a]/45 bg-[#faf8f2]/98 px-4 pb-6 pt-4 shadow-xl backdrop-blur-lg lg:hidden"
        >
          <p className="label-small-caps mb-3 px-2 text-[#2d6a4f]">
            {siteContent.brand.tagline}
          </p>

          <nav aria-label="Mobile navigation" className="divide-y divide-[#c5a55a]/20">
            {siteContent.navigation.map((item, idx) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center justify-between px-2 py-2.5 text-base font-medium text-[#132a1e] transition hover:text-[#2d6a4f]"
              >
                <span className="flex items-center gap-3">
                  <span className="text-[11px] font-semibold tracking-widest text-[#566b5f]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-editorial text-2xl">{item.label}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#c5a55a]" aria-hidden="true" />
              </a>
            ))}
          </nav>

          <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#c5a55a]/30 pt-4">
            <a
              href="#enquiry"
              onClick={() => setMobileOpen(false)}
              className="col-span-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#132a1e] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#faf8f2] uppercase"
            >
              <span>Get a Quote</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#c5a55a]" aria-hidden="true" />
            </a>

            <a
              href={siteContent.brand.contact.phones[0].href}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#132a1e]/15 bg-[#f4f0e6] px-3 py-2 text-xs font-semibold text-[#132a1e]"
            >
              <Phone className="h-3.5 w-3.5 text-[#2d6a4f]" aria-hidden="true" />
              <span>{siteContent.brand.contact.phones[0].display}</span>
            </a>

            <a
              href={siteContent.brand.contact.phones[1].href}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#132a1e]/15 bg-[#f4f0e6] px-3 py-2 text-xs font-semibold text-[#132a1e]"
            >
              <Phone className="h-3.5 w-3.5 text-[#2d6a4f]" aria-hidden="true" />
              <span>{siteContent.brand.contact.phones[1].display}</span>
            </a>

            <a
              href={siteContent.brand.contact.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#132a1e]/15 bg-[#f4f0e6] px-3 py-2 text-xs font-semibold text-[#132a1e]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#2d6a4f]" aria-hidden="true" />
              <span>{siteContent.brand.contact.instagram.handle}</span>
            </a>

            <button
              type="button"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#c5a55a]/50 bg-[#faf8f2] px-3 py-2 text-xs font-medium text-[#132a1e]"
            >
              <Eye className="h-3.5 w-3.5 text-[#2d6a4f]" aria-hidden="true" />
              <span>{reducedMotion ? "Motion: Reduced" : "Motion: Smooth"}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

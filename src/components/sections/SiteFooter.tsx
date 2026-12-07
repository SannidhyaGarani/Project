"use client";

import React, { useState } from "react";
import { ArrowUpRight, Instagram, Phone } from "lucide-react";
import { siteContent } from "@/content/site";

interface SiteFooterProps {
  onSelectProduct?: (productId: string) => void;
}

export function SiteFooter({ onSelectProduct }: SiteFooterProps) {
  const [legalOpen, setLegalOpen] = useState<"privacy" | "terms" | null>(null);

  return (
    <footer className="relative overflow-hidden bg-[#132a1e] text-[#faf8f2]">
      {/* Subtle botanical ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-0 h-80 w-80 rounded-full bg-[#2d6a4f]/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        {/* Closing Editorial Invitation Strip */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#c5a55a]/35 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="label-small-caps text-[#b7d69c]">
              THE CLOSED LOOP • {siteContent.brand.name}
            </p>
            <h2 className="font-editorial mt-2.5 text-3xl font-medium leading-[1.1] text-[#faf8f2] sm:text-5xl">
              {siteContent.brand.campaignLines[0]}
            </h2>
            <p className="mt-2.5 text-sm text-[#ddebd0] sm:text-base">
              {siteContent.brand.campaignLines[1]} —{" "}
              {siteContent.brand.subTagline}.
            </p>
          </div>

          <a
            href="#enquiry"
            className="inline-flex min-h-[48px] w-fit shrink-0 items-center gap-2 rounded-full border border-[#c5a55a] bg-[#faf8f2] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#132a1e] uppercase transition hover:bg-[#b7d69c]"
          >
            <span>Start a packaging conversation</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Structured 4-Column Architectural Directory */}
        <div className="grid grid-cols-1 gap-10 border-b border-[#c5a55a]/30 py-14 sm:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Brand & Values */}
          <div className="lg:col-span-4">
            <div className="inline-block rounded-2xl border border-[#c5a55a]/45 bg-[#faf8f2] p-3 shadow-sm">
              <img
                src={siteContent.brand.logo.src}
                alt={siteContent.brand.logo.alt}
                width={84}
                height={84}
                className="h-16 w-auto object-contain mix-blend-multiply"
              />
            </div>

            <p className="font-editorial mt-5 text-2xl font-medium text-[#faf8f2]">
              {siteContent.brand.tagline}
            </p>
            <p className="mt-1 text-xs font-medium tracking-wider text-[#b7d69c] uppercase">
              {siteContent.brand.subTagline}
            </p>

            <ul className="mt-5 flex flex-wrap gap-2">
              {siteContent.brand.values.map((val) => (
                <li
                  key={val}
                  className="rounded-full border border-[#c5a55a]/30 bg-[#1c3f2e]/75 px-3 py-1 text-[11px] text-[#ddebd0]"
                >
                  {val}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2: All 12 Product Links */}
          <div className="lg:col-span-4">
            <p className="label-small-caps text-[#b7d69c]">Product Range</p>
            <ul className="mt-4 grid grid-cols-1 gap-y-2 gap-x-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {siteContent.products.map((product) => (
                <li key={product.id}>
                  <a
                    href="#products"
                    onClick={() => onSelectProduct?.(product.id)}
                    className="text-sm text-[#ddebd0] transition hover:text-[#faf8f2] hover:underline hover:decoration-[#c5a55a] hover:underline-offset-4"
                  >
                    {product.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Homepage Sections */}
          <div className="lg:col-span-2">
            <p className="label-small-caps text-[#b7d69c]">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "The Closed Loop", href: "#top" },
                { label: "Manifesto", href: "#manifesto" },
                { label: "1L Flagship Bottle", href: "#hero-bottle" },
                { label: "Material Story", href: "#materials" },
                { label: "Industries", href: "#industries" },
                { label: "Proof & Standards", href: "#proof-and-standards" },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[#ddebd0] transition hover:text-[#faf8f2] hover:underline hover:decoration-[#c5a55a] hover:underline-offset-4"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Direct Contact */}
          <div className="lg:col-span-2">
            <p className="label-small-caps text-[#b7d69c]">Direct Desk</p>
            <ul className="mt-4 space-y-3 text-sm">
              {siteContent.brand.contact.phones.map((phone) => (
                <li key={phone.display}>
                  <a
                    href={phone.href}
                    className="inline-flex items-center gap-2 text-[#faf8f2] transition hover:text-[#b7d69c]"
                  >
                    <Phone
                      className="h-3.5 w-3.5 shrink-0 text-[#c5a55a]"
                      aria-hidden="true"
                    />
                    <span>{phone.display}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={siteContent.brand.contact.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#faf8f2] transition hover:text-[#b7d69c]"
                >
                  <Instagram
                    className="h-3.5 w-3.5 shrink-0 text-[#c5a55a]"
                    aria-hidden="true"
                  />
                  <span>{siteContent.brand.contact.instagram.handle}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Colophon & Legal Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#ddebd0]">
          <p>
            © {new Date().getFullYear()} {siteContent.brand.name}.{" "}
            {siteContent.brand.campaignLines[0]}.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() =>
                setLegalOpen((prev) => (prev === "privacy" ? null : "privacy"))
              }
              className="underline-offset-4 hover:text-[#faf8f2] hover:underline"
            >
              Privacy Notice
            </button>
            <button
              type="button"
              onClick={() =>
                setLegalOpen((prev) => (prev === "terms" ? null : "terms"))
              }
              className="underline-offset-4 hover:text-[#faf8f2] hover:underline"
            >
              Terms of Enquiry
            </button>
            <a
              href="#proof-and-standards"
              className="underline-offset-4 hover:text-[#faf8f2] hover:underline"
            >
              Verification Policy
            </a>
          </div>
        </div>

        {legalOpen && (
          <div
            role="region"
            aria-label={
              legalOpen === "privacy" ? "Privacy Notice" : "Terms of Enquiry"
            }
            className="mt-6 rounded-2xl border border-[#c5a55a]/40 bg-[#1c3f2e] p-5 text-xs leading-relaxed text-[#ddebd0]"
          >
            {legalOpen === "privacy" ? (
              <p>
                <strong className="text-[#faf8f2]">Privacy Notice:</strong>{" "}
                Details submitted through the Shrivana Eco Packaging enquiry
                form are used solely to respond to commercial, sample, and
                partnership requests.
              </p>
            ) : (
              <p>
                <strong className="text-[#faf8f2]">Terms of Enquiry:</strong>{" "}
                Product availability, lead times, and material documentation are
                confirmed directly by Shrivana Eco Packaging upon enquiry review.
              </p>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}

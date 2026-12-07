"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { getVisibleClaims, siteContent } from "@/content/site";

const BottlePlinthScene = dynamic(
  () =>
    import("@/components/three/BottlePlinthScene").then(
      (mod) => mod.BottlePlinthScene
    ),
  { ssr: false }
);

interface HeroProductSectionProps {
  hasWebGL: boolean;
  reducedMotion: boolean;
  onHighlightDocument?: (docId: string) => void;
  onEnquireBottle: () => void;
}

export function HeroProductSection({
  hasWebGL,
  reducedMotion,
  onHighlightDocument,
  onEnquireBottle,
}: HeroProductSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [edition, setEdition] = useState<"warli" | "geometric">("warli");
  const [inView, setInView] = useState(false);

  const visibleClaims = getVisibleClaims();
  const activeEditionMeta = siteContent.heroBottle.editions.find(
    (item) => item.id === edition
  )!;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="hero-bottle"
      ref={sectionRef}
      className="border-b border-[#c5a55a]/30 bg-[#faf8f2] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Title, Edition Switcher, and Pinned Claim Callouts */}
          <div className="lg:col-span-5">
            <p className="label-small-caps text-[#2d6a4f]">
              {siteContent.heroBottle.eyebrow}
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium text-[#132a1e] sm:text-4xl lg:text-5xl">
              {siteContent.heroBottle.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#3b5044]">
              {siteContent.heroBottle.subtitle}
            </p>

            {/* Accessible Edition Switcher */}
            <div
              role="group"
              aria-label="Bottle artwork edition"
              className="mt-6 flex flex-wrap gap-2"
            >
              {siteContent.heroBottle.editions.map((ed) => {
                const active = ed.id === edition;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    onClick={() => setEdition(ed.id)}
                    aria-pressed={active}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-[#132a1e] bg-[#132a1e] text-[#faf8f2]"
                        : "border-[#c5a55a]/50 bg-[#f4f0e6] text-[#132a1e] hover:border-[#2d6a4f]"
                    }`}
                  >
                    {ed.name}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs font-medium text-[#566b5f]">
              Active finish: <span className="text-[#132a1e]">{activeEditionMeta.finish}</span>{" "}
              (slot: <code className="text-[11px]">{activeEditionMeta.glbSlot}</code>)
            </p>

            {/* Supplied Claims Callouts */}
            <div className="mt-7 space-y-2.5">
              <p className="label-small-caps text-[#566b5f]">
                Supplied Material Claims
              </p>
              {visibleClaims.length === 0 ? (
                <p className="rounded-xl border border-[#c5a55a]/35 bg-[#f4f0e6] p-4 text-sm text-[#3b5044]">
                  Material claims are hidden from the public build until supporting basis documents are published.
                </p>
              ) : (
                visibleClaims.map((claim, i) => (
                  <div
                    key={claim.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#c5a55a]/40 bg-[#f4f0e6]/80 px-4 py-2.5"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-[11px] font-semibold text-[#2d6a4f]">
                        0{i + 1}
                      </span>
                      <span className="text-sm font-medium text-[#132a1e]">
                        {claim.statement}
                      </span>
                    </div>
                    <a
                      href="#proof-and-standards"
                      onClick={() => onHighlightDocument?.(claim.documentId)}
                      className="shrink-0 text-xs font-semibold text-[#2d6a4f] underline decoration-[#c5a55a] underline-offset-4 hover:text-[#132a1e]"
                    >
                      view basis
                    </a>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={onEnquireBottle}
              className="mt-7 inline-flex items-center rounded-full bg-[#132a1e] px-6 py-3 text-xs font-semibold tracking-wider text-[#faf8f2] uppercase transition hover:bg-[#2d6a4f]"
            >
              Enquire on 1 Litre Bottle
            </button>
          </div>

          {/* Right: 1L Bottle on Stone Plinth + Pinned Visual Callout Pins */}
          <div className="relative rounded-3xl border border-[#c5a55a]/40 bg-gradient-to-b from-[#f4f0e6] to-[#eae4d4] p-4 sm:p-6 lg:col-span-7">
            {hasWebGL ? (
              <BottlePlinthScene
                edition={edition}
                onEditionChange={setEdition}
                inView={inView}
                reducedMotion={reducedMotion}
              />
            ) : (
              /* Still fallback without WebGL */
              <div className="flex h-[380px] flex-col items-center justify-center rounded-2xl border border-[#c5a55a]/30 bg-[#faf8f2] p-6 text-center">
                <svg
                  viewBox="0 0 180 280"
                  className="h-56 w-auto"
                  role="img"
                  aria-label={`1 Litre ${activeEditionMeta.name} illustration`}
                >
                  <rect
                    x="55"
                    y="68"
                    width="70"
                    height="156"
                    rx="12"
                    fill={edition === "warli" ? "#121311" : "#F3EFE4"}
                    stroke="#C5A55A"
                    strokeWidth="2"
                  />
                  <polygon
                    points="62,68 118,68 104,42 76,42"
                    fill={edition === "warli" ? "#1E201D" : "#E5DEC9"}
                  />
                  <rect x="77" y="24" width="26" height="18" rx="4" fill="#132A1E" />
                  {edition === "warli" ? (
                    <g stroke="#FAF8F2" strokeWidth="2.5" fill="none">
                      <line x1="90" y1="195" x2="90" y2="112" />
                      <line x1="90" y1="138" x2="70" y2="122" />
                      <line x1="90" y1="138" x2="110" y2="122" />
                      <line x1="90" y1="164" x2="66" y2="148" />
                      <line x1="90" y1="164" x2="114" y2="148" />
                    </g>
                  ) : (
                    <g>
                      <polygon points="58,100 90,130 58,160" fill="#2D6A4F" />
                      <polygon points="122,100 90,130 122,160" fill="#B7D69C" />
                      <polygon points="58,160 90,190 122,160" fill="#C5A55A" />
                    </g>
                  )}
                  <ellipse cx="90" cy="238" rx="64" ry="14" fill="#D8D0BE" />
                </svg>
                <p className="mt-3 text-sm font-medium text-[#132a1e]">
                  {activeEditionMeta.name} — {activeEditionMeta.finish}
                </p>
              </div>
            )}

            {/* Pinned Callout Tags over Plinth corners (Desktop) */}
            {visibleClaims.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {visibleClaims.slice(0, 2).map((claim) => (
                  <div
                    key={`pin-${claim.id}`}
                    className="flex items-center justify-between rounded-xl border border-[#c5a55a]/45 bg-[#faf8f2]/92 px-3.5 py-2 text-xs"
                  >
                    <span className="font-medium text-[#132a1e]">{claim.shortLabel}</span>
                    <a
                      href="#proof-and-standards"
                      onClick={() => onHighlightDocument?.(claim.documentId)}
                      className="font-semibold text-[#2d6a4f] underline underline-offset-2"
                    >
                      view basis
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

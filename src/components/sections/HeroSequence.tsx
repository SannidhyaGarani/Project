"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ChevronLeft, ChevronRight } from "lucide-react";
import { getVisibleClaims, siteContent } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

const HeroClosedLoopCanvas = dynamic(
  () =>
    import("@/components/three/HeroClosedLoopScene").then(
      (mod) => mod.HeroClosedLoopCanvas
    ),
  { ssr: false }
);

interface HeroSequenceProps {
  hasWebGL: boolean;
  reducedMotion: boolean;
  onHighlightDocument?: (docId: string) => void;
  onSelectProduct?: (productId: string) => void;
}

export function HeroSequence({
  hasWebGL,
  reducedMotion,
  onHighlightDocument,
  onSelectProduct,
}: HeroSequenceProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [inView, setInView] = useState(true);

  const stages = siteContent.hero.stages;
  const visibleClaims = getVisibleClaims();
  const activeStage = stages[activeStageIdx] ?? stages[0];
  const progressPct = ((activeStageIdx + 1) / stages.length) * 100;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !hasWebGL || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const idx = Math.min(
            stages.length - 1,
            Math.max(0, Math.floor(self.progress * stages.length))
          );
          setActiveStageIdx((prev) => (prev === idx ? prev : idx));
        },
      });
      triggerRef.current = st;
    }, sectionRef);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, [hasWebGL, reducedMotion, stages.length]);

  const jumpToStage = (index: number) => {
    const clamped = Math.max(0, Math.min(stages.length - 1, index));
    setActiveStageIdx(clamped);
    const targetProgress = (clamped + 0.35) / stages.length;
    progressRef.current = targetProgress;

    if (triggerRef.current && !reducedMotion && hasWebGL) {
      const start = triggerRef.current.start;
      const end = triggerRef.current.end;
      const scrollY = start + (end - start) * targetProgress;
      window.scrollTo({ top: scrollY, behavior: "smooth" });
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="The Closed Loop — 7-stage packaging journey"
      className={`relative overflow-x-clip border-b border-[#c5a55a]/35 fibre-surface ${
        !reducedMotion && hasWebGL ? "lg:min-h-[380vh]" : ""
      }`}
    >
      <div
        ref={pinRef}
        className="relative mx-auto flex max-w-7xl flex-col justify-between px-4 pb-6 pt-0 sm:px-6 sm:pb-8 lg:sticky lg:top-0 lg:min-h-[92vh] lg:px-8 lg:py-10"
      >
        {/* Ambient morning sunlight & botanical blooms */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[400px] w-[400px] rounded-full bg-[#b7d69c]/24 blur-3xl lg:h-[640px] lg:w-[640px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-[300px] w-[300px] rounded-full bg-[#c5a55a]/12 blur-3xl"
        />
        {/* Seamless Edge-to-Edge Progressive 3D Canvas */}
        <div className="relative z-0 order-1 -mx-4 h-[42vh] min-h-[295px] overflow-hidden sm:-mx-6 sm:h-[46vh] sm:min-h-[350px] lg:pointer-events-none lg:order-none lg:absolute lg:inset-0 lg:mx-0 lg:h-full">
          {hasWebGL ? (
            <HeroClosedLoopCanvas
              progressRef={progressRef}
              inView={inView}
              reducedMotion={reducedMotion}
              onSelectOrbitProduct={(id) => {
                onSelectProduct?.(id);
                document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          ) : (
            <img
              src={siteContent.hero.fallbackImage}
              alt="Botanical leaf with morning dew — Green Minds India fallback visual"
              className="h-full w-full object-cover opacity-95"
            />
          )}

          {/* Soft cream bottom gradient melt on mobile so 3D subject floats naturally on the page */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#faf8f2] via-[#faf8f2]/60 to-transparent lg:hidden"
          />
        </div>

        {/* Desktop Luminous Readability Veil on left side only */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:z-[1] lg:bg-gradient-to-r lg:from-[#faf8f2]/92 lg:via-[#faf8f2]/52 lg:via-38% lg:to-transparent"
        />

        {/* Editorial Copy + Open 3D Stage + Compact Far-Right 01–07 Rail */}
        <div className="relative z-10 order-3 -mt-6 grid grid-cols-1 items-center gap-6 lg:my-auto lg:mt-0 lg:grid-cols-12 lg:gap-8 lg:py-8">
          <div className="max-w-xl lg:col-span-5">
            {/* Stage Pill + Mobile Prev/Next Micro-Controls */}
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#c5a55a]/55 bg-[#faf8f2]/92 px-3.5 py-1 shadow-2xs backdrop-blur-sm">
                <span className="text-xs font-semibold tracking-widest text-[#2d6a4f]">
                  {activeStage.step} / 07
                </span>
                <span className="h-3 w-px bg-[#c5a55a]/60" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#132a1e]">
                  {activeStage.label}
                </span>
              </div>

              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => jumpToStage(activeStageIdx - 1)}
                  disabled={activeStageIdx === 0}
                  aria-label="Previous hero stage"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c5a55a]/50 bg-[#faf8f2]/92 text-[#132a1e] shadow-2xs transition disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToStage(activeStageIdx + 1)}
                  disabled={activeStageIdx === stages.length - 1}
                  aria-label="Next hero stage"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c5a55a]/50 bg-[#faf8f2]/92 text-[#132a1e] shadow-2xs transition disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <h1 className="font-editorial text-[2.35rem] font-medium leading-[1.03] text-[#132a1e] sm:text-5xl lg:text-[4.15rem]">
              {activeStage.headline}
            </h1>

            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[#3b5044] sm:mt-4 sm:text-lg">
              {activeStage.body}
            </p>

            {/* Stage 05: Interactive product family tags */}
            {activeStage.key === "family" && (
              <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                {siteContent.hero.familyOrbitLabels.map((item) => (
                  <a
                    key={item.targetId}
                    href="#products"
                    onClick={() => onSelectProduct?.(item.targetId)}
                    className="rounded-full border border-[#132a1e]/15 bg-[#faf8f2]/92 px-3 py-1 text-xs font-medium text-[#132a1e] transition hover:border-[#2d6a4f] hover:bg-[#e8eee3]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}

            {/* Stage 06: PROOF — slim callouts with "view basis" links */}
            {activeStage.key === "proof" && (
              <div className="mt-4 space-y-2 sm:mt-5">
                {visibleClaims.length === 0 ? (
                  <p className="rounded-xl border border-[#c5a55a]/40 bg-[#faf8f2]/92 px-4 py-3 text-sm text-[#3b5044]">
                    Claims are hidden until supporting basis documents are published.
                  </p>
                ) : (
                  visibleClaims.map((claim) => (
                    <div
                      key={claim.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c5a55a]/50 bg-[#faf8f2]/94 px-3.5 py-2 text-xs shadow-2xs sm:text-sm"
                    >
                      <span className="font-medium text-[#132a1e]">
                        {claim.statement}
                      </span>
                      <a
                        href="#proof-and-standards"
                        onClick={() => onHighlightDocument?.(claim.documentId)}
                        className="text-xs font-semibold text-[#2d6a4f] underline decoration-[#c5a55a] underline-offset-4 hover:text-[#132a1e]"
                      >
                        view basis
                      </a>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Desktop Stage CTA Row (mobile buttons appear below stage pills) */}
            <div className="mt-7 hidden flex-wrap items-center gap-3 lg:flex">
              <a
                href="#enquiry"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#132a1e] bg-[#132a1e] px-6 py-3 text-sm font-semibold text-[#faf8f2] shadow-[0_8px_22px_rgba(19,42,30,0.14)] transition hover:border-[#c5a55a] hover:bg-[#1c3f2e]"
              >
                <span>
                  {activeStage.key === "return"
                    ? activeStage.ctaLabel
                    : "Start a packaging conversation"}
                </span>
                <ArrowDownRight className="h-4 w-4 shrink-0 text-[#c5a55a]" aria-hidden="true" />
              </a>

              <a
                href="#products"
                className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-[#2d6a4f] underline-offset-4 hover:underline"
              >
                Explore 12 products
              </a>
            </div>
          </div>

          {/* Right-side Thin 01–07 Clickable Progress Rail (Desktop) */}
          <div className="hidden justify-end lg:col-span-7 lg:flex">
            <nav
              aria-label="Closed loop sequence stages"
              className="relative flex w-44 flex-col gap-1 rounded-2xl border border-[#c5a55a]/45 bg-[#faf8f2]/88 p-2.5 shadow-sm backdrop-blur-md"
            >
              <div
                aria-hidden="true"
                className="mb-1 h-1 w-full overflow-hidden rounded-full bg-[#132a1e]/10"
              >
                <div
                  className="h-full rounded-full bg-[#2d6a4f] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {stages.map((stage, idx) => {
                const isCurrent = idx === activeStageIdx;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => jumpToStage(idx)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`group flex items-center gap-3 rounded-xl px-3.5 py-1.5 text-left transition ${
                      isCurrent
                        ? "bg-[#132a1e] text-[#faf8f2] shadow-xs"
                        : "text-[#3b5044] hover:bg-[#e8eee3] hover:text-[#132a1e]"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-semibold tracking-widest ${
                        isCurrent ? "text-[#b7d69c]" : "text-[#566b5f]"
                      }`}
                    >
                      {stage.step}
                    </span>
                    <span className="h-px w-4 bg-[#c5a55a]/60" aria-hidden="true" />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      {stage.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Mobile & Tablet Progress Hairline + Stage Selector Strip */}
        <div className="relative z-10 order-4 mt-5 flex flex-col gap-3">
          <div className="lg:hidden">
            <div
              aria-hidden="true"
              className="mb-3 h-[2px] w-full overflow-hidden rounded-full bg-[#132a1e]/10"
            >
              <div
                className="h-full rounded-full bg-[#2d6a4f] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <nav
              aria-label="Closed loop stages"
              className="shelf-scroll flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {stages.map((stage, idx) => {
                const isCurrent = idx === activeStageIdx;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => jumpToStage(idx)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                      isCurrent
                        ? "border-[#132a1e] bg-[#132a1e] text-[#faf8f2]"
                        : "border-[#c5a55a]/45 bg-[#faf8f2]/90 text-[#3b5044]"
                    }`}
                  >
                    {stage.step} {stage.label}
                  </button>
                );
              })}
            </nav>

            {/* Mobile & Tablet CTA Buttons positioned cleanly below stage pills */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <a
                href="#enquiry"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#132a1e] bg-[#132a1e] px-6 py-3 text-[12px] font-semibold tracking-[0.08em] text-[#faf8f2] uppercase shadow-[0_8px_22px_rgba(19,42,30,0.14)] transition hover:border-[#c5a55a] hover:bg-[#1c3f2e] sm:w-auto"
              >
                <span>
                  {activeStage.key === "return"
                    ? activeStage.ctaLabel
                    : "Start a packaging conversation"}
                </span>
                <ArrowDownRight className="h-4 w-4 shrink-0 text-[#c5a55a]" aria-hidden="true" />
              </a>

              <a
                href="#products"
                className="inline-flex min-h-[46px] w-full items-center justify-center whitespace-nowrap rounded-full border border-[#c5a55a]/65 bg-[#faf8f2]/95 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#132a1e] transition hover:border-[#2d6a4f] hover:bg-[#e8eee3] sm:w-auto"
              >
                Explore 12 products
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c5a55a]/30 pt-3 text-[11px] text-[#566b5f] sm:text-xs">
            <span>
              {hasWebGL && !reducedMotion
                ? "Scroll to unfold the Closed Loop (reverses cleanly)"
                : "Select stages 01–07 to explore the Closed Loop"}
            </span>
            <span className="label-small-caps text-[#2d6a4f]">
              {siteContent.brand.campaignLines[1]}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

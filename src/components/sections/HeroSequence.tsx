"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDownRight, Pause, Play } from "lucide-react";
import { siteContent } from "@/content/site";

interface HeroSequenceProps {
  reducedMotion: boolean;
}

export function HeroSequence({ reducedMotion }: HeroSequenceProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (reducedMotion || paused) {
      video.pause();
    } else {
      video.play().catch(() => {
        // Ignore autoplay promise rejection in restricted environments
      });
    }
  }, [reducedMotion, paused]);

  const isPlaying = !reducedMotion && !paused;

  return (
    <section
      id="top"
      aria-label="Green Minds India — Redefining living without plastic"
      className="relative overflow-hidden border-b border-[#c5a55a]/35 bg-[#faf8f2]"
    >
      <div className="relative mx-auto flex max-w-7xl flex-col justify-between px-4 pb-8 pt-0 sm:px-6 sm:pb-10 lg:min-h-[86vh] lg:px-8 lg:py-16">
        {/* Seamless Video Stage (edge-to-edge mobile top -> full-bleed desktop background) */}
        <div className="relative z-0 -mx-4 h-[44vh] min-h-[290px] overflow-hidden sm:-mx-6 sm:h-[48vh] sm:min-h-[340px] lg:absolute lg:inset-0 lg:mx-0 lg:h-full">
          <video
            ref={videoRef}
            src={siteContent.hero.videoUrl}
            poster={siteContent.hero.fallbackImage}
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Green Minds India compostable packaging hero video"
            className="h-full w-full object-cover"
          />

          {/* Soft cream bottom melt on mobile so video blends cleanly into content */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#faf8f2] via-[#faf8f2]/65 to-transparent lg:hidden"
          />

          {/* Desktop left-side editorial readability veil */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:bg-gradient-to-r lg:from-[#faf8f2]/95 lg:via-[#faf8f2]/72 lg:via-45% lg:to-[#faf8f2]/15"
          />

          {/* Subtle Video Play/Pause Control */}
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            aria-label={isPlaying ? "Pause hero video" : "Play hero video"}
            className="absolute bottom-4 right-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c5a55a]/60 bg-[#faf8f2]/90 text-[#132a1e] shadow-xs backdrop-blur-sm transition hover:bg-[#132a1e] hover:text-[#faf8f2] lg:bottom-6 lg:right-8"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Hero Editorial Content */}
        <div className="relative z-10 -mt-5 my-auto max-w-xl lg:mt-auto lg:py-8">
          <div className="mb-3.5 inline-flex items-center gap-2.5 rounded-full border border-[#c5a55a]/55 bg-[#faf8f2]/92 px-3.5 py-1 shadow-2xs backdrop-blur-sm">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#2d6a4f] uppercase">
              {siteContent.brand.name}
            </span>
            <span className="h-3 w-px bg-[#c5a55a]/60" aria-hidden="true" />
            <span className="text-[11px] font-medium text-[#132a1e]">
              {siteContent.brand.subTagline}
            </span>
          </div>

          <h1 className="font-editorial text-[2.35rem] font-medium leading-[1.03] text-[#132a1e] sm:text-5xl lg:text-[4.25rem]">
            {siteContent.hero.headline}
          </h1>

          <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-[#3b5044] sm:mt-4 sm:text-lg">
            {siteContent.hero.subheadline}
          </p>

          {/* Single-line CTA Buttons */}
          <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3">
            <a
              href="#enquiry"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#132a1e] bg-[#132a1e] px-6 py-3 text-[12px] font-semibold tracking-[0.08em] text-[#faf8f2] uppercase shadow-[0_8px_22px_rgba(19,42,30,0.14)] transition hover:border-[#c5a55a] hover:bg-[#1c3f2e] sm:w-auto sm:text-sm sm:normal-case sm:tracking-normal"
            >
              <span>Start a packaging conversation</span>
              <ArrowDownRight
                className="h-4 w-4 shrink-0 text-[#c5a55a]"
                aria-hidden="true"
              />
            </a>

            <a
              href="#products"
              className="inline-flex min-h-[46px] w-full items-center justify-center whitespace-nowrap rounded-full border border-[#c5a55a]/65 bg-[#faf8f2]/95 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#132a1e] transition hover:border-[#2d6a4f] hover:bg-[#e8eee3] sm:w-auto lg:border-[#c5a55a]/50 lg:bg-[#faf8f2]/85 lg:text-sm"
            >
              Explore 12 products
            </a>
          </div>
        </div>

        {/* Bottom Campaign Hairline */}
        <div className="relative z-10 mt-8 hidden items-center justify-between border-t border-[#c5a55a]/35 pt-4 text-xs text-[#3b5044] lg:flex">
          <span>{siteContent.brand.tagline}</span>
          <span className="label-small-caps text-[#2d6a4f]">
            {siteContent.brand.campaignLines[1]}
          </span>
        </div>
      </div>
    </section>
  );
}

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
  const [videoReady, setVideoReady] = useState(false);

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
  const showPlaceholder = reducedMotion || !videoReady;

  return (
    <section
      id="top"
      aria-label="Shrivana Eco Packaging — Redefining living without plastic"
      className="relative w-full overflow-hidden border-b border-[#132a1e]/12 bg-[#faf8f2]"
    >
      {/* Full-Website-Width Video Stage with Pixabay Leaf Placeholder Until Loaded */}
      <div className="relative z-0 h-[44vh] min-h-[290px] w-full overflow-hidden sm:h-[48vh] sm:min-h-[340px] lg:absolute lg:inset-0 lg:h-full">
        <video
          ref={videoRef}
          src={siteContent.hero.videoUrl}
          poster={siteContent.hero.loadingImage}
          autoPlay={!reducedMotion}
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          aria-label="Shrivana Eco Packaging compostable packaging hero video"
          className="h-full w-full object-cover"
        />

        {/* Pixabay image stays visible until the hero video is loaded (or in reduced-motion mode) */}
        <img
          src={siteContent.hero.loadingImage}
          alt="Fresh green foliage — Shrivana Eco Packaging hero backdrop"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            showPlaceholder ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#faf8f2] via-[#faf8f2]/70 to-transparent lg:hidden"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:bg-gradient-to-r lg:from-[#faf8f2]/95 lg:via-[#faf8f2]/72 lg:via-42% lg:to-[#faf8f2]/10"
        />

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={isPlaying ? "Pause hero video" : "Play hero video"}
          className="absolute bottom-4 right-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#132a1e]/20 bg-[#faf8f2]/90 text-[#132a1e] backdrop-blur-sm transition hover:bg-[#132a1e] hover:text-[#faf8f2] lg:bottom-6 lg:right-8"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Editorial Content Container */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-between px-4 pb-10 pt-2 sm:px-6 sm:pb-12 lg:min-h-[86vh] lg:px-8 lg:py-16">
        <div className="-mt-4 my-auto max-w-xl lg:mt-auto lg:py-8">
          <h1 className="font-editorial text-[2.45rem] font-medium leading-[1.02] text-[#132a1e] sm:text-5xl lg:text-[4.35rem]">
            Redefining living{" "}
            <span className="italic font-normal text-[#2d6a4f]">
              without plastic.
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#3b5044] sm:text-lg">
            {siteContent.hero.subheadline}
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3.5">
            <a
              href="#enquiry"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#132a1e] px-7 py-3 text-[12px] font-semibold tracking-[0.1em] text-[#faf8f2] uppercase transition hover:bg-[#2d6a4f] sm:w-auto"
            >
              <span>Start a packaging conversation</span>
              <ArrowDownRight
                className="h-4 w-4 shrink-0 text-[#c5a55a]"
                aria-hidden="true"
              />
            </a>

            <a
              href="#products"
              className="inline-flex min-h-[46px] w-full items-center justify-center whitespace-nowrap rounded-full border border-[#132a1e]/25 bg-[#faf8f2]/90 px-6 py-2.5 text-xs font-semibold tracking-wide text-[#132a1e] transition hover:border-[#132a1e] hover:bg-[#e8eee3] sm:w-auto"
            >
              Explore 12 products
            </a>
          </div>
        </div>

        <div className="mt-10 hidden items-center justify-between border-t border-[#132a1e]/12 pt-4 text-xs text-[#3b5044] lg:flex">
          <span>{siteContent.brand.tagline}</span>
          <span className="label-small-caps text-[#2d6a4f]">
            {siteContent.brand.campaignLines[1]}
          </span>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

interface MaterialStorySectionProps {
  reducedMotion: boolean;
}

export function MaterialStorySection({ reducedMotion }: MaterialStorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [loopProgress, setLoopProgress] = useState(1);

  const stages = siteContent.materialStory.stages;

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) {
      setLoopProgress(1);
      return;
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        onUpdate: (self) => {
          setLoopProgress(self.progress);
          const idx = Math.min(
            stages.length - 1,
            Math.max(0, Math.floor(self.progress * stages.length))
          );
          setActiveStage(idx);
        },
      });
    });

    return () => mm.revert();
  }, [reducedMotion, stages.length]);

  const circumference = 2 * Math.PI * 116;
  const strokeDashoffset = circumference * (1 - Math.max(0.12, loopProgress));

  return (
    <section
      id="materials"
      ref={sectionRef}
      className={`border-b border-[#c5a55a]/30 bg-[#e8eee3] py-20 sm:py-24 ${
        !reducedMotion ? "lg:min-h-[190vh]" : ""
      }`}
    >
      <div
        ref={pinRef}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:sticky lg:top-24 lg:px-8"
      >
        <div className="mb-12 max-w-2xl">
          <p className="label-small-caps text-[#2d6a4f]">
            {siteContent.materialStory.eyebrow}
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-medium text-[#132a1e] sm:text-4xl lg:text-5xl">
            {siteContent.materialStory.title}
          </h2>
          <p className="mt-3 text-base text-[#3b5044]">
            {siteContent.materialStory.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Closed-Loop Scroll Diagram */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
              <svg
                viewBox="0 0 280 280"
                className="h-full w-full"
                role="img"
                aria-label="Closed loop diagram: Fibre to Form to Compost"
              >
                {/* Base Track Ring */}
                <circle
                  cx="140"
                  cy="140"
                  r="116"
                  fill="#FAF8F2"
                  stroke="rgba(197,165,90,0.4)"
                  strokeWidth="1.5"
                />
                {/* Animated Loop Progress Arc */}
                <circle
                  cx="140"
                  cy="140"
                  r="116"
                  fill="none"
                  stroke="#2D6A4F"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 140 140)"
                />
                {/* Node Markers at 120° intervals */}
                {[
                  { angle: -90, label: "01" },
                  { angle: 30, label: "02" },
                  { angle: 150, label: "03" },
                ].map((node, idx) => {
                  const rad = (node.angle * Math.PI) / 180;
                  const nx = 140 + 116 * Math.cos(rad);
                  const ny = 140 + 116 * Math.sin(rad);
                  const isActive = idx === activeStage;
                  return (
                    <g key={node.label}>
                      <circle
                        cx={nx}
                        cy={ny}
                        r={isActive ? 18 : 14}
                        fill={isActive ? "#132A1E" : "#FAF8F2"}
                        stroke="#C5A55A"
                        strokeWidth="1.5"
                      />
                      <text
                        x={nx}
                        y={ny + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="600"
                        fill={isActive ? "#FAF8F2" : "#132A1E"}
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-12 text-center">
                <span className="label-small-caps text-[#2d6a4f]">
                  {stages[activeStage]?.step}
                </span>
                <span className="font-editorial mt-1 text-3xl font-medium text-[#132a1e]">
                  {stages[activeStage]?.title}
                </span>
                <span className="mt-1 text-xs text-[#3b5044]">
                  {stages[activeStage]?.subtitle}
                </span>
              </div>
            </div>
          </div>

          {/* Stage Details — Clean Architectural Ledger */}
          <div className="divide-y divide-[#132a1e]/15 border-y border-[#132a1e]/15 lg:col-span-7">
            {stages.map((stage, idx) => {
              const isCurrent = idx === activeStage;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  className={`w-full px-4 py-5 text-left transition sm:px-6 ${
                    isCurrent
                      ? "bg-[#faf8f2]"
                      : "bg-transparent hover:bg-[#faf8f2]/60"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`text-xs font-semibold tracking-widest ${
                          isCurrent ? "text-[#2d6a4f]" : "text-[#566b5f]"
                        }`}
                      >
                        {stage.step}
                      </span>
                      <h3 className="font-editorial text-2xl font-medium text-[#132a1e]">
                        {stage.title}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-[#566b5f]">
                      {stage.subtitle}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#3b5044]">
                    {stage.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

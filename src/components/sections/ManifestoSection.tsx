"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteContent } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

interface ManifestoSectionProps {
  reducedMotion: boolean;
}

export function ManifestoSection({ reducedMotion }: ManifestoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const words = siteContent.manifesto.statement.split(" ");

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const spans = gsap.utils.toArray<HTMLElement>("[data-manifesto-word]");
      gsap.fromTo(
        spans,
        { opacity: 0.16, y: 8 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="border-b border-[#132a1e]/12 bg-[#faf8f2] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <p className="label-small-caps mb-6 text-[#2d6a4f]">
          {siteContent.manifesto.eyebrow}
        </p>

        <blockquote className="font-editorial text-3xl font-normal leading-[1.18] text-[#132a1e] sm:text-5xl lg:text-[3.5rem]">
          {words.map((word, index) => (
            <span
              key={`${word}-${index}`}
              data-manifesto-word
              className="mr-[0.26em] inline-block"
              style={reducedMotion ? { opacity: 1 } : undefined}
            >
              {word}
            </span>
          ))}
        </blockquote>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#132a1e]/12 pt-6">
          <p className="text-sm font-medium text-[#3b5044]">
            {siteContent.manifesto.subtext}
          </p>
          <p className="text-xs font-medium tracking-wide text-[#566b5f]">
            {siteContent.brand.values.join("  ·  ")}
          </p>
        </div>
      </div>
    </section>
  );
}

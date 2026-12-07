"use client";

import React from "react";
import { siteContent } from "@/content/site";

interface IndustriesSectionProps {
  onSelectIndustryEnquiry: (industryName: string) => void;
}

export function IndustriesSection({
  onSelectIndustryEnquiry,
}: IndustriesSectionProps) {
  return (
    <section
      id="industries"
      className="border-b border-[#c5a55a]/30 bg-[#faf8f2] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="label-small-caps text-[#2d6a4f]">
            {siteContent.industries.eyebrow}
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-medium text-[#132a1e] sm:text-4xl lg:text-5xl">
            {siteContent.industries.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {siteContent.industries.items.map((industry, idx) => (
            <article
              key={industry.id}
              className="flex flex-col justify-between rounded-2xl border border-[#c5a55a]/40 bg-[#f4f0e6]/75 p-6 transition hover:border-[#2d6a4f] hover:bg-[#faf8f2]"
            >
              <div>
                <span className="text-xs font-semibold tracking-widest text-[#2d6a4f]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="font-editorial mt-2 text-2xl font-medium text-[#132a1e]">
                  {industry.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3b5044]">
                  {industry.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#c5a55a]/25 pt-3">
                  {industry.relevantProducts.map((prod) => (
                    <span
                      key={prod}
                      className="rounded-full bg-[#e8eee3] px-2.5 py-0.5 text-[11px] font-medium text-[#132a1e]"
                    >
                      {prod}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectIndustryEnquiry(industry.name)}
                className="mt-5 text-left text-xs font-semibold text-[#2d6a4f] underline decoration-[#c5a55a] underline-offset-4 hover:text-[#132a1e]"
              >
                Enquire for {industry.name}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

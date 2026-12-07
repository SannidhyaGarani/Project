import React from "react";
import { getVisibleImpactMetrics, siteContent } from "@/content/site";

export function ImpactSection() {
  const metrics = getVisibleImpactMetrics();

  return (
    <section
      id="impact"
      className="border-b border-[#c5a55a]/30 bg-[#132a1e] py-20 text-[#faf8f2] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="label-small-caps text-[#b7d69c]">
            {siteContent.impact.eyebrow}
          </p>
          <h2 className="font-editorial mt-3 text-3xl font-medium leading-tight text-[#faf8f2] sm:text-5xl">
            {siteContent.impact.title}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#ddebd0] sm:text-lg">
            {siteContent.impact.statement}
          </p>
        </div>

        {/* Metrics render real numbers ONLY when a verifiable source is supplied */}
        {metrics.length > 0 && (
          <div className="mt-14 grid grid-cols-1 border-t border-[#faf8f2]/18 md:grid-cols-3 md:divide-x md:divide-[#faf8f2]/18">
            {metrics.map((slot) => (
              <div
                key={slot.id}
                className="border-b border-[#faf8f2]/18 py-6 md:border-b-0 md:px-6 md:first:pl-0 md:last:pr-0"
              >
                <p className="label-small-caps text-[#b7d69c]">{slot.label}</p>
                {slot.value && slot.verifiableSourceUrl ? (
                  <>
                    <p className="font-editorial mt-3 text-4xl font-medium text-[#faf8f2]">
                      {slot.value}
                      {slot.unit ? (
                        <span className="ml-2 text-lg text-[#ddebd0]">{slot.unit}</span>
                      ) : null}
                    </p>
                    <a
                      href={slot.verifiableSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block text-xs font-medium text-[#c5a55a] underline underline-offset-4"
                    >
                      Source: {slot.verifiableSourceTitle ?? "View verifiable record"}
                    </a>
                  </>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-[#faf8f2]/90">
                      Verifiable source slot pending
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#ddebd0]/80">
                      {slot.placeholderNote}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

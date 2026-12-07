"use client";

import React from "react";
import { Download, FileCheck2, FileClock } from "lucide-react";
import {
  BUILD_MODE,
  getPublishedDocuments,
  siteContent,
} from "@/content/site";

interface ProofStandardsSectionProps {
  highlightedDocId: string | null;
}

export function ProofStandardsSection({
  highlightedDocId,
}: ProofStandardsSectionProps) {
  const publishedDocs = getPublishedDocuments();
  const pendingDocs = siteContent.supportingDocuments.filter(
    (doc) => !doc.fileUrl
  );

  return (
    <section
      id="proof-and-standards"
      className="border-b border-[#c5a55a]/30 bg-[#f4f0e6] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="label-small-caps text-[#2d6a4f]">
            {siteContent.proofAndStandards.eyebrow}
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-medium text-[#132a1e] sm:text-4xl lg:text-5xl">
            {siteContent.proofAndStandards.title}
          </h2>
        </div>

        {/* Downloadable cards — populated ONLY with supplied documents */}
        {publishedDocs.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {publishedDocs.map((doc) => {
              const isHighlighted = doc.id === highlightedDocId;
              return (
                <article
                  key={doc.id}
                  id={doc.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-[#faf8f2] p-6 transition ${
                    isHighlighted
                      ? "border-[#2d6a4f] ring-2 ring-[#2d6a4f]/30"
                      : "border-[#c5a55a]/45"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="label-small-caps text-[#2d6a4f]">
                        {doc.category}
                      </span>
                      <FileCheck2
                        className="h-4 w-4 text-[#2d6a4f]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-editorial mt-3 text-2xl font-medium text-[#132a1e]">
                      {doc.title}
                    </h3>
                  </div>

                  <a
                    href={doc.fileUrl!}
                    download
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#132a1e] px-4 py-2.5 text-xs font-semibold text-[#faf8f2] transition hover:bg-[#2d6a4f]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Document</span>
                  </a>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#c5a55a]/45 bg-[#faf8f2] p-7">
            <div className="flex items-start gap-3">
              <FileClock
                className="mt-0.5 h-5 w-5 shrink-0 text-[#2d6a4f]"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-editorial text-2xl font-medium text-[#132a1e]">
                  {siteContent.proofAndStandards.emptyStateTitle}
                </h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#3b5044]">
                  {siteContent.proofAndStandards.emptyStateBody}
                </p>
              </div>
            </div>

            {BUILD_MODE === "preview" && pendingDocs.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pendingDocs.map((doc) => {
                  const isHighlighted = doc.id === highlightedDocId;
                  return (
                    <div
                      key={doc.id}
                      id={doc.id}
                      className={`rounded-xl border p-4 transition ${
                        isHighlighted
                          ? "border-[#132a1e] bg-[#e8eee3] ring-2 ring-[#2d6a4f]/30"
                          : "border-[#c5a55a]/40 bg-[#f4f0e6]/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="label-small-caps text-[#2d6a4f]">
                          {doc.category}
                        </span>
                        <span className="rounded-full border border-[#c5a55a]/60 bg-[#faf8f2] px-2 py-0.5 text-[10px] font-semibold text-[#566b5f]">
                          Pending Supply
                        </span>
                      </div>
                      <h4 className="mt-2 text-sm font-semibold text-[#132a1e]">
                        {doc.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#566b5f]">
                        {doc.placeholderNote}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

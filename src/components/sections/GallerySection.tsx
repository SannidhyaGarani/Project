import React from "react";
import { Camera, Film } from "lucide-react";
import { siteContent } from "@/content/site";

export function GallerySection() {
  return (
    <section
      id="gallery"
      className="border-b border-[#c5a55a]/30 bg-[#faf8f2] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="label-small-caps text-[#2d6a4f]">
            {siteContent.gallery.eyebrow}
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-medium text-[#132a1e] sm:text-4xl lg:text-5xl">
            {siteContent.gallery.title}
          </h2>
          <p className="mt-3 text-base text-[#3b5044]">
            {siteContent.gallery.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {siteContent.gallery.slots.map((slot) => (
            <figure
              key={slot.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#c5a55a]/40 bg-[#f4f0e6]"
            >
              <div className="relative flex aspect-[4/3] items-center justify-center bg-[#e8eee3] p-5">
                {slot.mediaUrl ? (
                  slot.kind === "video" ? (
                    <video
                      src={slot.mediaUrl}
                      poster={slot.posterUrl ?? undefined}
                      controls
                      preload="metadata"
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    <img
                      src={slot.mediaUrl}
                      alt={slot.title}
                      loading="lazy"
                      className="h-full w-full rounded-xl object-cover"
                    />
                  )
                ) : (
                  <div className="flex flex-col items-center text-center">
                    {slot.kind === "video" ? (
                      <Film className="h-8 w-8 text-[#2d6a4f]" aria-hidden="true" />
                    ) : (
                      <Camera className="h-8 w-8 text-[#2d6a4f]" aria-hidden="true" />
                    )}
                    <span className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#132a1e]">
                      {slot.kind === "video" ? "Video Slot" : "Photo Slot"}
                    </span>
                    <span className="mt-1 max-w-[200px] text-[11px] leading-snug text-[#566b5f]">
                      {slot.placeholderNote}
                    </span>
                  </div>
                )}

                <span className="absolute left-3 top-3 rounded-full border border-[#c5a55a]/50 bg-[#faf8f2]/92 px-2.5 py-0.5 text-[10px] font-semibold text-[#132a1e]">
                  {slot.category}
                </span>
              </div>

              <figcaption className="p-4">
                <p className="text-sm font-semibold text-[#132a1e]">{slot.title}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

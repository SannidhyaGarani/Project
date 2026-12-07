"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronLeft,
  ChevronRight,
  Grid,
  Layers,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { siteContent } from "@/content/site";

const ProductShelf3D = dynamic(
  () =>
    import("@/components/three/ProductShelf3D").then((mod) => mod.ProductShelf3D),
  { ssr: false }
);

interface ProductWorldSectionProps {
  hasWebGL: boolean;
  reducedMotion: boolean;
  selectedProductId: string | null;
  onEnquireProduct: (productName: string) => void;
}

export function ProductWorldSection({
  hasWebGL,
  reducedMotion,
  selectedProductId,
  onEnquireProduct,
}: ProductWorldSectionProps) {
  const products = siteContent.products;
  const sectionRef = useRef<HTMLElement>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [viewMode, setViewMode] = useState<"shelf" | "grid">("shelf");
  const [manualIndex, setManualIndex] = useState<number | null>(null);
  const [inView, setInView] = useState(false);

  const effectiveViewMode = hasWebGL ? viewMode : "grid";
  const selectedIdxFromProp = selectedProductId
    ? products.findIndex((p) => p.id === selectedProductId)
    : -1;
  const activeIndex =
    manualIndex !== null
      ? manualIndex
      : selectedIdxFromProp >= 0
      ? selectedIdxFromProp
      : 0;

  const activeProduct = products[activeIndex] ?? products[0];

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

  const selectProduct = (idx: number) => {
    const clamped = Math.max(0, Math.min(products.length - 1, idx));
    setManualIndex(clamped);
    chipRefs.current[clamped]?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  return (
    <section
      id="products"
      ref={sectionRef}
      className="border-b border-[#c5a55a]/35 bg-[#f4f0e6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Masthead & View Switcher */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="label-small-caps text-[#2d6a4f]">
              PRODUCT WORLD • 12 SOLUTIONS
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-medium text-[#132a1e] sm:text-4xl lg:text-5xl">
              Plastic-free forms across every workflow
            </h2>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[#c5a55a]/50 bg-[#faf8f2] p-1 shadow-2xs">
            {hasWebGL && (
              <button
                type="button"
                onClick={() => setViewMode("shelf")}
                aria-pressed={effectiveViewMode === "shelf"}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  effectiveViewMode === "shelf"
                    ? "bg-[#132a1e] text-[#faf8f2]"
                    : "text-[#132a1e] hover:bg-[#e8eee3]"
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3D Shelf</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={effectiveViewMode === "grid"}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                effectiveViewMode === "grid"
                  ? "bg-[#132a1e] text-[#faf8f2]"
                  : "text-[#132a1e] hover:bg-[#e8eee3]"
              }`}
            >
              <Grid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Plain Grid</span>
            </button>
          </div>
        </div>

        {/* Atelier Split Showcase (Interactive 3D Shelf + Integrated Dossier & Quick Index) */}
        {effectiveViewMode === "shelf" && hasWebGL ? (
          <div className="space-y-4 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-7 lg:space-y-0">
            {/* Mobile-First Top Product Selector Strip */}
            <div className="lg:hidden">
              <nav
                aria-label="Select product to inspect in 3D"
                className="shelf-scroll -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-2"
              >
                {products.map((product, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={product.id}
                      ref={(el) => {
                        chipRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => selectProduct(idx)}
                      aria-current={isSelected ? "true" : undefined}
                      className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        isSelected
                          ? "border-[#132a1e] bg-[#132a1e] text-[#faf8f2] shadow-xs"
                          : "border-[#c5a55a]/45 bg-[#faf8f2] text-[#132a1e]"
                      }`}
                    >
                      <span
                        className={
                          isSelected ? "text-[#b7d69c]" : "text-[#2d6a4f]"
                        }
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{product.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Left Column (Desktop) / Center Stage (Mobile): Interactive 3D Shelf + Edge Arrows */}
            <div className="relative lg:col-span-7">
              <ProductShelf3D
                products={products}
                activeIndex={activeIndex}
                onSelectIndex={selectProduct}
                inView={inView}
                reducedMotion={reducedMotion}
              />

              {/* Top-left Active Counter Pill */}
              <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-[#c5a55a]/55 bg-[#faf8f2]/92 px-3 py-1 backdrop-blur-sm sm:left-4 sm:top-4">
                <span className="text-[11px] font-semibold tracking-widest text-[#2d6a4f]">
                  {String(activeIndex + 1).padStart(2, "0")} / 12
                </span>
                <span className="h-3 w-px bg-[#c5a55a]/50" aria-hidden="true" />
                <span className="text-[10px] font-semibold tracking-wider text-[#132a1e] uppercase">
                  {activeProduct.glbSlot}
                </span>
              </div>

              {/* Floating Edge Prev/Next Buttons for effortless thumb & click navigation */}
              <button
                type="button"
                onClick={() => selectProduct(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous product on 3D shelf"
                className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#c5a55a]/60 bg-[#faf8f2]/92 text-[#132a1e] shadow-sm backdrop-blur-sm transition hover:bg-[#132a1e] hover:text-[#faf8f2] disabled:pointer-events-none disabled:opacity-30 sm:left-4"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => selectProduct(activeIndex + 1)}
                disabled={activeIndex === products.length - 1}
                aria-label="Next product on 3D shelf"
                className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#c5a55a]/60 bg-[#faf8f2]/92 text-[#132a1e] shadow-sm backdrop-blur-sm transition hover:bg-[#132a1e] hover:text-[#faf8f2] disabled:pointer-events-none disabled:opacity-30 sm:right-4"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Right Column (Desktop) / Bottom Dossier (Mobile): Active Product Details + Quick Catalogue */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              {/* Active Product Editorial Dossier */}
              <article className="flex flex-1 flex-col justify-between rounded-3xl border border-[#c5a55a]/45 bg-[#faf8f2] p-6 shadow-2xs sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="label-small-caps text-[#2d6a4f]">
                      Item {String(activeIndex + 1).padStart(2, "0")} of 12
                    </span>
                    <span className="rounded-full border border-[#c5a55a]/45 bg-[#f4f0e6] px-2.5 py-0.5 text-[10px] font-semibold text-[#566b5f]">
                      {activeProduct.modelUrl ? "Supplied GLB" : "3D Preview Slot"}
                    </span>
                  </div>

                  <h3 className="font-editorial mt-2 text-2xl font-medium leading-[1.15] tracking-tight text-[#132a1e] sm:text-[1.85rem] lg:text-[2.1rem]">
                    {activeProduct.name}
                  </h3>

                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#3b5044] sm:text-[14.5px]">
                    {activeProduct.description}
                  </p>

                  {/* Three Supplied Benefits */}
                  <div className="mt-4 grid grid-cols-1 gap-1.5 border-t border-[#c5a55a]/30 pt-3.5 sm:grid-cols-3 lg:grid-cols-1">
                    {activeProduct.benefits.map((benefit) => (
                      <div
                        key={benefit}
                        className="flex items-center gap-2 rounded-xl border border-[#132a1e]/10 bg-[#f4f0e6]/70 px-3 py-1.5 text-[11.5px] font-medium text-[#132a1e] sm:text-xs"
                      >
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#2d6a4f]"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnquireProduct(activeProduct.name)}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#132a1e] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#faf8f2] uppercase transition hover:bg-[#2d6a4f]"
                  >
                    <span>Request specification &amp; quote</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>

              {/* Desktop Quick 12-Item Index Selector */}
              <div className="hidden rounded-2xl border border-[#c5a55a]/40 bg-[#faf8f2]/85 p-3 lg:block">
                <p className="label-small-caps mb-2 px-1 text-[#566b5f]">
                  Switch Product Model
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {products.map((product, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => selectProduct(idx)}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                          isSelected
                            ? "bg-[#132a1e] font-semibold text-[#faf8f2]"
                            : "text-[#3b5044] hover:bg-[#e8eee3] hover:text-[#132a1e]"
                        }`}
                      >
                        <span
                          className={`text-[10px] font-semibold ${
                            isSelected ? "text-[#b7d69c]" : "text-[#2d6a4f]"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="truncate">{product.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Plain Grid View (also automatic WebGL-free fallback) */
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product, idx) => (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[#c5a55a]/40 bg-[#faf8f2] p-6 transition hover:border-[#2d6a4f]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-widest text-[#2d6a4f]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="rounded-full bg-[#e8eee3] px-2.5 py-0.5 text-[10px] font-medium text-[#132a1e]">
                      {product.photoUrl ? "Supplied photo" : "Photo slot"}
                    </span>
                  </div>

                  {/* Product visual slot */}
                  <div className="mt-3 flex h-36 items-center justify-center rounded-xl border border-[#c5a55a]/25 bg-[#f4f0e6] p-3">
                    {product.photoUrl ? (
                      <img
                        src={product.photoUrl}
                        alt={product.name}
                        className="h-full w-auto object-contain"
                      />
                    ) : (
                      <div className="text-center">
                        <svg
                          viewBox="0 0 64 64"
                          className="mx-auto h-12 w-12 text-[#2d6a4f]"
                          aria-hidden="true"
                        >
                          <path
                            d="M16 48 C14 28, 26 16, 48 14 C46 34, 34 48, 16 48 Z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M16 48 C26 36, 36 26, 48 14"
                            fill="none"
                            stroke="#C5A55A"
                            strokeWidth="1.5"
                          />
                        </svg>
                        <p className="mt-1 text-[11px] font-medium text-[#566b5f]">
                          {product.glbSlot}
                        </p>
                      </div>
                    )}
                  </div>

                  <h3 className="font-editorial mt-4 text-2xl font-medium text-[#132a1e]">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3b5044]">
                    {product.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-[#c5a55a]/25 pt-3">
                    {product.benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-center gap-2 text-xs font-medium text-[#132a1e]"
                      >
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#2d6a4f]"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onEnquireProduct(product.name)}
                  className="mt-5 min-h-[44px] w-full rounded-full border border-[#132a1e]/20 bg-[#f3efe4] py-2.5 text-xs font-semibold text-[#132a1e] transition hover:bg-[#132a1e] hover:text-[#faf8f2]"
                >
                  Enquire about {product.name}
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

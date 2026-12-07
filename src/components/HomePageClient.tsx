"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { detectWebGLSupport } from "@/lib/webgl";
import { siteContent } from "@/content/site";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { LeafCursor } from "@/components/LeafCursor";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { HeroSequence } from "@/components/sections/HeroSequence";
import { ManifestoSection } from "@/components/sections/ManifestoSection";
import { ProductWorldSection } from "@/components/sections/ProductWorldSection";
import { HeroProductSection } from "@/components/sections/HeroProductSection";
import { MaterialStorySection } from "@/components/sections/MaterialStorySection";
import { IndustriesSection } from "@/components/sections/IndustriesSection";
import { ImpactSection } from "@/components/sections/ImpactSection";
import { ProofStandardsSection } from "@/components/sections/ProofStandardsSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { EnquirySection } from "@/components/sections/EnquirySection";
import { SiteFooter } from "@/components/sections/SiteFooter";

gsap.registerPlugin(ScrollTrigger);

const noopSubscribe = () => () => {};

export function HomePageClient() {
  const { reducedMotion, toggleReducedMotion } = useMotionPreference();
  const hasWebGL = useSyncExternalStore(
    noopSubscribe,
    detectWebGLSupport,
    () => true
  );
  const [highlightedDocId, setHighlightedDocId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [enquiryProduct, setEnquiryProduct] = useState<string>(
    siteContent.products[0].name
  );
  const [enquiryIndustry, setEnquiryIndustry] = useState<string>(
    siteContent.industries.items[0].name
  );

  // Smooth wheel scrolling (Lenis) synced with GSAP ScrollTrigger while preserving native keyboard navigation
  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  const jumpToEnquiryWithProduct = (productName: string) => {
    setEnquiryProduct(productName);
    document.getElementById("enquiry")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const jumpToEnquiryWithIndustry = (industryName: string) => {
    setEnquiryIndustry(industryName);
    document.getElementById("enquiry")?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <div className="min-h-screen bg-[#faf8f2] text-[#132a1e]">
      <LeafCursor disabled={reducedMotion} />

      {/* 1. Header */}
      <SiteHeader
        reducedMotion={reducedMotion}
        onToggleReducedMotion={toggleReducedMotion}
      />

      <main id="main-content">
        {/* 2. Hero Scroll Sequence (The Closed Loop, 7 states) */}
        <HeroSequence
          hasWebGL={hasWebGL}
          reducedMotion={reducedMotion}
          onHighlightDocument={setHighlightedDocId}
          onSelectProduct={setSelectedProductId}
        />

        {/* 3. Manifesto */}
        <ManifestoSection reducedMotion={reducedMotion} />

        {/* 4. Product World (12 products horizontal 3D shelf + Plain Grid) */}
        <ProductWorldSection
          hasWebGL={hasWebGL}
          reducedMotion={reducedMotion}
          selectedProductId={selectedProductId}
          onEnquireProduct={jumpToEnquiryWithProduct}
        />

        {/* 5. Hero Product (1L Bottle on Stone Plinth) */}
        <HeroProductSection
          hasWebGL={hasWebGL}
          reducedMotion={reducedMotion}
          onHighlightDocument={setHighlightedDocId}
          onEnquireBottle={() => jumpToEnquiryWithProduct("Compostable Bottle System")}
        />

        {/* 6. Material Story (Fibre to Form to Compost pinned diagram) */}
        <MaterialStorySection reducedMotion={reducedMotion} />

        {/* 7. Industries */}
        <IndustriesSection
          onSelectIndustryEnquiry={jumpToEnquiryWithIndustry}
        />

        {/* 8. Impact */}
        <ImpactSection />

        {/* 9. Proof and Standards */}
        <ProofStandardsSection highlightedDocId={highlightedDocId} />

        {/* 10. Gallery */}
        <GallerySection />

        {/* 11. Enquiry */}
        <EnquirySection
          selectedProduct={enquiryProduct}
          onProductChange={setEnquiryProduct}
          selectedIndustry={enquiryIndustry}
          onIndustryChange={setEnquiryIndustry}
        />
      </main>

      {/* 12. Footer */}
      <SiteFooter onSelectProduct={setSelectedProductId} />
    </div>
  );
}

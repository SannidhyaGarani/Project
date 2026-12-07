export type BuildMode = "preview" | "public";

export interface SupportingDocument {
  id: string;
  title: string;
  category: "Certificate" | "Test Report" | "Standard";
  /** Null until the real PDF/document is supplied in public/documents/ */
  fileUrl: string | null;
  placeholderNote: string;
}

export interface EnvironmentalClaim {
  id: string;
  /** Exact claim text supplied by Green Minds India */
  statement: string;
  shortLabel: string;
  /** Every claim must reference a supporting document slot */
  documentId: string;
}

export interface ProductItem {
  id: string;
  name: string;
  glbSlot: string;
  /** Null until real .glb is placed in public/models/ */
  modelUrl: string | null;
  /** Null until real photography is supplied in public/images/products/ */
  photoUrl: string | null;
  description: string;
  /** Three supplied brand-aligned benefits (no invented specs or capacities) */
  benefits: [string, string, string];
  placeholderNote: string;
}

export interface HeroStage {
  step: string; // "01".."07"
  key: "leaf" | "globe" | "fibre" | "fold" | "family" | "proof" | "return";
  label: string;
  headline: string;
  body: string;
  ctaLabel?: string;
}

export interface MaterialLoopStage {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface IndustryItem {
  id: string;
  name: string;
  summary: string;
  relevantProducts: string[];
}

export interface GallerySlot {
  id: string;
  title: string;
  kind: "photo" | "video";
  category: "Concept Art (Supplied Poster)" | "Product Photography" | "Facility";
  /** Null until real media file is supplied */
  mediaUrl: string | null;
  posterUrl: string | null;
  aspect: "4/3" | "16/9" | "3/4";
  placeholderNote: string;
}

export interface ImpactMetricSlot {
  id: string;
  label: string;
  value: string | null;
  unit: string | null;
  verifiableSourceTitle: string | null;
  verifiableSourceUrl: string | null;
  placeholderNote: string;
}

/**
 * Single source of truth for Green Minds India homepage content, claims,
 * models, images, and links.
 *
 * PUBLIC BUILD RULE:
 * Set NEXT_PUBLIC_BUILD_MODE=public to automatically hide any environmental
 * claim whose linked supporting document does not yet have a real `fileUrl`,
 * and any impact metric without a verifiable source.
 */
export const BUILD_MODE: BuildMode =
  process.env.NEXT_PUBLIC_BUILD_MODE === "public" ? "public" : "preview";

export const siteContent = {
  brand: {
    name: "Shrivana Eco Packaging",
    tagline: "Innovating for a sustainable future",
    subTagline: "Healthier People • Cleaner Planet",
    campaignLines: [
      "Redefining Living Without Plastic",
      "A step towards net zero carbon",
    ] as const,
    values: [
      "Eco-friendly",
      "Biodegradable",
      "Sustainable and durable",
      "A cleaner greener tomorrow",
    ] as const,
    logo: {
      /** Exact supplied logo file (not redrawn) */
      src: "/brand/shrivana-logo.jpg",
      alt: "Shrivana Eco Packaging",
      isPlaceholder: false,
      placeholderNote: "Supplied Shrivana Eco Packaging logo file.",
    },
    contact: {
      phones: [
        { display: "72839 49621", href: "tel:+917283949621" },
        { display: "+91 70461 90435", href: "tel:+917046190435" },
      ],
      instagram: {
        handle: "@greenminds_india",
        url: "https://www.instagram.com/greenminds_india/",
      },
      /** Documented backend connection point for quote submissions */
      enquiryEndpoint: "/api/enquiry",
    },
  },

  seo: {
    title: "Shrivana Eco Packaging — Compostable, Plastic-Free Packaging",
    description:
      "Shrivana Eco Packaging: Innovating for a sustainable future. Healthier People • Cleaner Planet. Redefining living without plastic across compostable bottles, bags, films, and food packaging.",
    ogImage: "/images/og-image.svg",
  },

  navigation: [
    { label: "Products", href: "#products" },
    { label: "Materials", href: "#materials" },
    { label: "Industries", href: "#industries" },
    { label: "Sustainability", href: "#impact" },
    { label: "About", href: "#manifesto" },
    { label: "Contact", href: "#enquiry" },
  ],

  hero: {
    videoUrl:
      "https://res.cloudinary.com/dzrp8eb8d/video/upload/v1796656874/601103396_1796656603085033_wky1h4.mp4",
    loadingImage:
      "https://images.unsplash.com/photo-1683095095747-2a3a10d836fb?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    fallbackImage: "/images/hero-fallback.svg",
    headline: "Redefining living without plastic.",
    subheadline:
      "Innovating for a sustainable future — Healthier People • Cleaner Planet. A step towards net zero carbon across everyday packaging.",
    stages: [
      {
        step: "01",
        key: "leaf",
        label: "Leaf",
        headline: "Redefining living without plastic.",
        body: "Innovating for a sustainable future — beginning with plant matter, morning dew, and zero synthetic polymers.",
      },
      {
        step: "02",
        key: "globe",
        label: "Globe",
        headline: "Healthier People • Cleaner Planet.",
        body: "A single leaf folds into a living sphere — a step towards net zero carbon across everyday supply chains.",
      },
      {
        step: "03",
        key: "fibre",
        label: "Fibre",
        headline: "From botanical structure to honest fibre.",
        body: "Cellulose fibres and reused cardboard board form a tactile, breathable substrate ready to take shape.",
      },
      {
        step: "04",
        key: "fold",
        label: "Fold",
        headline: "Origami precision. Living surface.",
        body: "The sheet creases into our 1 litre premium bottle as Warli-inspired tree artwork prints directly onto the vessel.",
      },
      {
        step: "05",
        key: "family",
        label: "Family",
        headline: "One material philosophy. Twelve forms.",
        body: "Bottles, caps & preforms, stretch film, food packaging, retail bags, grow bags, courier, garbage and biomedical bags.",
      },
      {
        step: "06",
        key: "proof",
        label: "Proof",
        headline: "Built on verifiable material claims.",
        body: "Every environmental statement is paired with a dedicated basis link so procurement teams can inspect supporting records.",
      },
      {
        step: "07",
        key: "return",
        label: "Return",
        headline: "Back to earth, nourishing the next cycle.",
        body: "A cleaner greener tomorrow — packaging designed to soften, return to soil, and leave no plastic behind.",
        ctaLabel: "Start a packaging conversation",
      },
    ] satisfies HeroStage[],
    familyOrbitLabels: [
      { label: "Compostable Bottle System", targetId: "compostable-bottle-system" },
      { label: "Caps & Preforms", targetId: "caps-and-preforms" },
      { label: "Compostable Stretch Film", targetId: "compostable-stretch-film" },
      { label: "Shopping Bags", targetId: "shopping-bags" },
      { label: "Compostable Food Packaging", targetId: "compostable-food-packaging" },
      { label: "Courier Bags", targetId: "courier-bags" },
    ],
  },

  manifesto: {
    eyebrow: "THE CLOSED LOOP",
    statement:
      "Packaging should behave like a leaf: purposeful in its season, resilient in service, and generous when it returns to the earth.",
    subtext: "Innovating for a sustainable future — Healthier People • Cleaner Planet.",
  },

  /**
   * Supporting documents for Proof & Standards (Section 9) and Claim basis links.
   * Only entries with a non-null `fileUrl` render as downloadable cards.
   */
  supportingDocuments: [
    {
      id: "doc-compostable-material",
      title: "100% Compostable Material Basis",
      category: "Test Report",
      fileUrl: null,
      placeholderNote: "Supply laboratory test report / certificate PDF for 100% compostable material claim.",
    },
    {
      id: "doc-plastic-free",
      title: "100% Plastic-Free Material Declaration",
      category: "Certificate",
      fileUrl: null,
      placeholderNote: "Supply polymer-free verification document for 100% plastic-free material claim.",
    },
    {
      id: "doc-reused-cardboard",
      title: "Reused & Recyclable Cardboard Sourcing Record",
      category: "Standard",
      fileUrl: null,
      placeholderNote: "Supply material composition / sourcing record for reused and recyclable cardboard claim.",
    },
    {
      id: "doc-carbon-footprint",
      title: "Carbon Footprint Comparison vs. Glass Bottle",
      category: "Test Report",
      fileUrl: null,
      placeholderNote: "Supply life-cycle assessment (LCA) supporting 'up to 6 times lower than a glass bottle'.",
    },
    {
      id: "doc-shelf-life",
      title: "1 Litre Bottle Shelf Life Stability Record",
      category: "Test Report",
      fileUrl: null,
      placeholderNote: "Supply shelf-life validation report supporting 'up to 6 months'.",
    },
  ] satisfies SupportingDocument[],

  /** Exact environmental claims supplied by Green Minds India */
  claims: [
    {
      id: "claim-compostable",
      statement: "100% compostable material",
      shortLabel: "100% compostable",
      documentId: "doc-compostable-material",
    },
    {
      id: "claim-plastic-free",
      statement: "100% plastic-free material",
      shortLabel: "100% plastic-free",
      documentId: "doc-plastic-free",
    },
    {
      id: "claim-cardboard",
      statement: "Made from reused and recyclable cardboard",
      shortLabel: "Reused & recyclable cardboard",
      documentId: "doc-reused-cardboard",
    },
    {
      id: "claim-carbon",
      statement: "Carbon footprint up to 6 times lower than a glass bottle",
      shortLabel: "Up to 6× lower carbon vs. glass",
      documentId: "doc-carbon-footprint",
    },
    {
      id: "claim-shelf-life",
      statement: "Shelf life up to 6 months",
      shortLabel: "Shelf life up to 6 months",
      documentId: "doc-shelf-life",
    },
  ] satisfies EnvironmentalClaim[],

  glbSlots: {
    leaf: { slot: "leaf", modelUrl: null as string | null },
    globe: { slot: "globe", modelUrl: null as string | null },
    bottleWarli: { slot: "bottle-warli", modelUrl: null as string | null },
    bottleGeometric: { slot: "bottle-geometric", modelUrl: null as string | null },
  },

  products: [
    {
      id: "compostable-bottle-system",
      name: "Compostable Bottle System",
      glbSlot: "compostable-bottle-system",
      modelUrl: null,
      photoUrl: null,
      description:
        "1 litre plastic-free bottle system pairing plant-fibre board structure with expressive Warli or geometric surface editions.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (compostable-bottle-system.glb) and product photograph.",
    },
    {
      id: "caps-and-preforms",
      name: "Caps & Preforms",
      glbSlot: "caps-and-preforms",
      modelUrl: null,
      photoUrl: null,
      description:
        "Compostable closures and preforms engineered to complete plastic-free liquid and dry packaging assemblies.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (caps-and-preforms.glb) and product photograph.",
    },
    {
      id: "compostable-stretch-film",
      name: "Compostable Stretch Film",
      glbSlot: "compostable-stretch-film",
      modelUrl: null,
      photoUrl: null,
      description:
        "Matte plant-based pallet and parcel wrap designed to secure transit loads without conventional cling plastic.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (compostable-stretch-film.glb) and product photograph.",
    },
    {
      id: "shopping-bags",
      name: "Shopping Bags",
      glbSlot: "shopping-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Tactile, plastic-free carry bags suited for retail stores, boutiques, and brand-forward customer handovers.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (shopping-bags.glb) and product photograph.",
    },
    {
      id: "compostable-food-packaging",
      name: "Compostable Food Packaging",
      glbSlot: "compostable-food-packaging",
      modelUrl: null,
      photoUrl: null,
      description:
        "Clean, plastic-free food containers and service packs built for restaurants, caterers, and hospitality teams.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (compostable-food-packaging.glb) and product photograph.",
    },
    {
      id: "grocery-bags",
      name: "Grocery Bags",
      glbSlot: "grocery-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Everyday produce and supermarket carry bags crafted for dependable dry and fresh-market loads.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (grocery-bags.glb) and product photograph.",
    },
    {
      id: "garment-bags",
      name: "Garment Bags",
      glbSlot: "garment-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Protective breathable covers for tailored clothing, retail racks, and dry-cleaning distribution.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (garment-bags.glb) and product photograph.",
    },
    {
      id: "apparel-and-accessories-bags",
      name: "Apparel & Accessories Bags",
      glbSlot: "apparel-and-accessories-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Inner and outer folding pouches replacing polybags across fashion, footwear, and lifestyle warehousing.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (apparel-and-accessories-bags.glb) and product photograph.",
    },
    {
      id: "plant-grow-bags",
      name: "Plant Grow Bags",
      glbSlot: "plant-grow-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Soil-friendly nursery bags that support healthy root establishment without leaving persistent plastic sleeves in beds.",
      benefits: ["Eco-friendly", "Biodegradable", "A cleaner greener tomorrow"],
      placeholderNote: "Supply real GLB (plant-grow-bags.glb) and product photograph.",
    },
    {
      id: "courier-bags",
      name: "Courier Bags",
      glbSlot: "courier-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Opaque, dispatch-ready e-commerce mailers built to protect shipments without synthetic poly mailers.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (courier-bags.glb) and product photograph.",
    },
    {
      id: "garbage-bags",
      name: "Garbage Bags",
      glbSlot: "garbage-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Compostable bin liners for organic and general facility collection across offices, campuses, and homes.",
      benefits: ["Eco-friendly", "Biodegradable", "A cleaner greener tomorrow"],
      placeholderNote: "Supply real GLB (garbage-bags.glb) and product photograph.",
    },
    {
      id: "biomedical-waste-bags",
      name: "Biomedical Waste Bags",
      glbSlot: "biomedical-waste-bags",
      modelUrl: null,
      photoUrl: null,
      description:
        "Purpose-built healthcare collection bags designed for hospital and clinical segregation workflows.",
      benefits: ["Eco-friendly", "Biodegradable", "Sustainable and durable"],
      placeholderNote: "Supply real GLB (biomedical-waste-bags.glb) and product photograph.",
    },
  ] satisfies ProductItem[],

  heroBottle: {
    eyebrow: "FLAGSHIP VESSEL • 1 LITRE",
    title: "The 1 Litre Premium Bottle",
    subtitle:
      "Drag horizontally across the stone plinth to inspect both surface editions: matte black with Warli-style tree art and our geometric multicolour pattern.",
    editions: [
      {
        id: "warli" as const,
        name: "Warli Tree Edition",
        finish: "Matte black vessel with Warli-style tree art",
        glbSlot: "bottle-warli",
      },
      {
        id: "geometric" as const,
        name: "Geometric Pattern Edition",
        finish: "Botanical cream & forest geometric multicolour pattern",
        glbSlot: "bottle-geometric",
      },
    ],
  },

  materialStory: {
    eyebrow: "MATERIAL ARCHITECTURE",
    title: "Fibre to form to compost",
    subtitle: "A step towards net zero carbon — designed as a closed biological loop.",
    stages: [
      {
        id: "fibre",
        step: "01",
        title: "Fibre",
        subtitle: "Plant cellulose & reused cardboard",
        description:
          "Raw botanical fibres and reused, recyclable cardboard pulp are refined without synthetic plasticisers.",
      },
      {
        id: "form",
        step: "02",
        title: "Form",
        subtitle: "Moulded, folded & sealed for service",
        description:
          "Precision forming shapes durable bottles, films, and bags engineered for everyday commercial handling.",
      },
      {
        id: "compost",
        step: "03",
        title: "Compost",
        subtitle: "Returns cleanly to soil",
        description:
          "At end of service, the material breaks down organically — closing the loop towards a cleaner greener tomorrow.",
      },
    ] satisfies MaterialLoopStage[],
  },

  industries: {
    eyebrow: "SECTORS WE SERVE",
    title: "Built for real operational requirements",
    items: [
      {
        id: "retail",
        name: "Retail",
        summary: "Plastic-free carry and display packaging tailored for storefront and brand integrity.",
        relevantProducts: ["Shopping Bags", "Compostable Bottle System", "Grocery Bags"],
      },
      {
        id: "food-service",
        name: "Food Service",
        summary: "Compostable containers, beverage vessels, and wraps for hospitality and delivery kitchens.",
        relevantProducts: ["Compostable Food Packaging", "Compostable Bottle System", "Caps & Preforms"],
      },
      {
        id: "e-commerce",
        name: "E-Commerce",
        summary: "Transit-ready mailers and pallet stretch film replacing single-use poly dispatch.",
        relevantProducts: ["Courier Bags", "Compostable Stretch Film"],
      },
      {
        id: "garments",
        name: "Garments",
        summary: "Breathable garment covers and folding apparel pouches for textile mills and fashion houses.",
        relevantProducts: ["Garment Bags", "Apparel & Accessories Bags"],
      },
      {
        id: "agriculture-nurseries",
        name: "Agriculture & Nurseries",
        summary: "Biodegradable sapling sleeves and agricultural bags aligned with soil health.",
        relevantProducts: ["Plant Grow Bags", "Compostable Stretch Film"],
      },
      {
        id: "waste-management",
        name: "Waste Management",
        summary: "Compostable collection liners supporting municipal and institutional organic segregation.",
        relevantProducts: ["Garbage Bags"],
      },
      {
        id: "healthcare",
        name: "Healthcare",
        summary: "Dedicated biomedical waste bags engineered for hospital and clinical protocols.",
        relevantProducts: ["Biomedical Waste Bags", "Garbage Bags"],
      },
    ] satisfies IndustryItem[],
  },

  impact: {
    eyebrow: "NET ZERO DIRECTION",
    title: "Redefining Living Without Plastic",
    statement:
      "Every shift from petroleum polymers to plant-fibre packaging is a step towards net zero carbon. We publish impact figures here only alongside verifiable, source-backed records.",
    /** Leave metrics null until company-supplied verified numbers + source links are available */
    metricSlots: [
      {
        id: "impact-plastic-displaced",
        label: "Conventional Plastic Displaced",
        value: null,
        unit: null,
        verifiableSourceTitle: null,
        verifiableSourceUrl: null,
        placeholderNote: "Supply verified annual plastic-displacement figure and audit source.",
      },
      {
        id: "impact-carbon-reduction",
        label: "Verified Carbon Footprint Delta",
        value: null,
        unit: null,
        verifiableSourceTitle: null,
        verifiableSourceUrl: null,
        placeholderNote: "Supply audited LCA figure and downloadable source URL.",
      },
      {
        id: "impact-compost-cycle",
        label: "Verified Composting Window",
        value: null,
        unit: null,
        verifiableSourceTitle: null,
        verifiableSourceUrl: null,
        placeholderNote: "Supply accredited lab disintegration timeframe and report URL.",
      },
    ] satisfies ImpactMetricSlot[],
  },

  proofAndStandards: {
    eyebrow: "PROOF & STANDARDS",
    title: "Documentation & Verification",
    emptyStateTitle: "Verification dossier awaiting supplied documents",
    emptyStateBody:
      "Shrivana Eco Packaging publishes certificates, laboratory test reports, and standard compliance sheets exclusively when verified source files are supplied. Placeholder slots below mark where each basis record attaches.",
  },

  gallery: {
    eyebrow: "STUDIO & FACILITY",
    title: "Products in real light",
    subtitle:
      "Dedicated slots for real product photography, facility video, and concept posters (marked clearly until photography replaces concept art).",
    slots: [
      {
        id: "gallery-warli-concept",
        title: "1 Litre Bottle — Warli Edition",
        kind: "photo",
        category: "Concept Art (Supplied Poster)",
        mediaUrl: null,
        posterUrl: null,
        aspect: "3/4",
        placeholderNote: "Supply real studio photograph of the 1L Warli tree bottle (or supplied poster asset).",
      },
      {
        id: "gallery-geometric-concept",
        title: "1 Litre Bottle — Geometric Edition",
        kind: "photo",
        category: "Concept Art (Supplied Poster)",
        mediaUrl: null,
        posterUrl: null,
        aspect: "3/4",
        placeholderNote: "Supply real studio photograph of the 1L geometric multicolour bottle (or supplied poster asset).",
      },
      {
        id: "gallery-product-lineup",
        title: "Compostable Bag & Film Lineup",
        kind: "photo",
        category: "Product Photography",
        mediaUrl: null,
        posterUrl: null,
        aspect: "4/3",
        placeholderNote: "Supply real photograph of bags, stretch film, and food packaging.",
      },
      {
        id: "gallery-facility-reel",
        title: "Production & Material Testing Facility",
        kind: "video",
        category: "Facility",
        mediaUrl: null,
        posterUrl: null,
        aspect: "16/9",
        placeholderNote: "Supply facility walkthrough video (.mp4/.webm) and poster still.",
      },
    ] satisfies GallerySlot[],
  },

  enquiry: {
    eyebrow: "DIRECT ENQUIRY",
    title: "Start a packaging conversation",
    subtitle:
      "Tell us about your industry, target product format, and indicative volume. Our team responds directly by phone or email.",
    quantityOptions: [
      "Sample / Pilot Evaluation",
      "Small Commercial Batch",
      "Monthly Recurring Supply",
      "Enterprise / Multi-Site Rollout",
    ],
  },

  footer: {
    legalLinks: [
      { label: "Privacy Notice", href: "#privacy-notice" },
      { label: "Terms of Enquiry", href: "#terms-of-enquiry" },
      { label: "Verification Policy", href: "#proof-and-standards" },
    ],
  },
} as const;

export function getDocumentById(id: string): SupportingDocument | undefined {
  return siteContent.supportingDocuments.find((doc) => doc.id === id);
}

/**
 * Enforces the content rule:
 * - In `public` mode, hides any claim whose supporting document has no `fileUrl`.
 * - In `preview` mode, returns all supplied claims along with their document status.
 */
export function getVisibleClaims(): Array<
  EnvironmentalClaim & { document: SupportingDocument | undefined; isVerified: boolean }
> {
  return siteContent.claims
    .map((claim) => {
      const document = getDocumentById(claim.documentId);
      const isVerified = Boolean(document?.fileUrl);
      return { ...claim, document, isVerified };
    })
    .filter((item) => (BUILD_MODE === "public" ? item.isVerified : true));
}

export function getPublishedDocuments(): SupportingDocument[] {
  return siteContent.supportingDocuments.filter((doc) => Boolean(doc.fileUrl));
}

export function getVisibleImpactMetrics(): ImpactMetricSlot[] {
  return siteContent.impact.metricSlots.filter((slot) =>
    BUILD_MODE === "public"
      ? Boolean(slot.value && slot.verifiableSourceUrl)
      : true
  );
}

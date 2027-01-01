export interface HeroSlide {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleHighlight: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  secondaryText?: string;
  secondaryLink?: string;
}

export interface OfferingItem {
  title: string;
  subtitle: string;
  image: string;
  link: string;
  tag: string;
}

export interface DesignIdeaCard {
  title: string;
  badge: string;
  image: string;
  caption: string;
}

export interface DesignIdeasConfig {
  livingRoom: DesignIdeaCard;
  masterBedroom: DesignIdeaCard;
  lighting: DesignIdeaCard;
  signatureLounge: DesignIdeaCard;
  kitchen: DesignIdeaCard;
  wardrobe: DesignIdeaCard;
}

export interface DeliveredHomeItem {
  title: string;
  location: string;
  area: string;
  image: string;
  slug: string;
}

export interface GuaranteeItem {
  title: string;
  description: string;
}

export interface ProcessStepHomeItem {
  step: string;
  title: string;
  desc: string;
}

export interface ArticleItem {
  title: string;
  date: string;
  image: string;
  readTime: string;
}

export const STUDIO_FOUNDED_YEAR = 2011;
export const STUDIO_YEARS_EXPERIENCE = `${Math.max(15, new Date().getFullYear() - STUDIO_FOUNDED_YEAR)}+`;

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "Turnkey Architecture & Interior Craft",
    titleLine1: `Over ${Math.max(15, new Date().getFullYear() - 2011)} years of`,
    titleHighlight: "thoughtful interior architecture",
    subtitle:
      "Spaces shaped by natural light, authentic stone, and quiet joinery. Residential, penthouse, and commercial interiors delivered with single-point turnkey accountability.",
    image: "https://lh3.googleusercontent.com/d/13MLCbdqy_mWAY2Rg1EYFWOh9iO38Wvwu",
    ctaText: "Book Free Consultation",
    ctaLink: "/contact",
    secondaryText: "Explore Studio Solutions ↓",
    secondaryLink: "#one-stop-shop",
  },
  {
    id: "slide-2",
    eyebrow: "Residential Architecture",
    titleLine1: "Spaces designed around",
    titleHighlight: "how you truly live",
    subtitle:
      "Double-height living pavilions framed by vein-cut travertine, European oak joinery, and single-source turnkey delivery.",
    image: "https://lh3.googleusercontent.com/d/1Du9bv87hjZ8ySVHnckG5lSL1xQjvxogE",
    ctaText: "Explore Delivered Homes",
    ctaLink: "#delivered-homes",
    secondaryText: "View Gallery →",
    secondaryLink: "/gallery",
  },
  {
    id: "slide-3",
    eyebrow: "Private Residential Retreats",
    titleLine1: "Quiet calm refined with",
    titleHighlight: "natural stone & warm daylight",
    subtitle:
      "Custom walk-in dressing suites, fluted acoustic panelling, and layered ambient lighting designed for everyday comfort.",
    image: "https://lh3.googleusercontent.com/d/18ZSfvj53ZvlAwj7l6-7la5FHHXcbadWg",
    ctaText: "View Master Suites",
    ctaLink: "/gallery",
    secondaryText: "Book Consultation →",
    secondaryLink: "/contact",
  },
  {
    id: "slide-4",
    eyebrow: "Precision Modular Homes",
    titleLine1: "German-grade precision with",
    titleHighlight: "disciplined turnkey delivery",
    subtitle:
      "Laser-banded cabinetry, Blum motion systems, and 154+ factory quality checks before white-glove handover.",
    image: "https://lh3.googleusercontent.com/d/1YXSBTgbi5JUhDBtEQzQALMB_e3PAGd8r",
    ctaText: "Book Free Consultation",
    ctaLink: "/contact",
    secondaryText: "Explore Offerings ↓",
    secondaryLink: "#one-stop-shop",
  },
];

export const DEFAULT_OFFERINGS: OfferingItem[] = [
  {
    title: "Modular Interiors",
    subtitle: "Functional kitchens, wardrobes, and built-in storage",
    image: "https://lh3.googleusercontent.com/d/1YXSBTgbi5JUhDBtEQzQALMB_e3PAGd8r",
    link: "/services",
    tag: "PRECISION JOINERY",
  },
  {
    title: "Full Home Interiors",
    subtitle: "Complete turnkey interior solutions for your home",
    image: "https://lh3.googleusercontent.com/d/1Du9bv87hjZ8ySVHnckG5lSL1xQjvxogE",
    link: "/services",
    tag: "END-TO-END",
  },
  {
    title: "Signature Residences",
    subtitle: "Custom architectural finishes tailored to your home",
    image: "https://lh3.googleusercontent.com/d/18ZSfvj53ZvlAwj7l6-7la5FHHXcbadWg",
    link: "/services",
    tag: "CUSTOM FINISHES",
  },
  {
    title: "Value Interiors",
    subtitle: "Well-crafted interiors built for practical modern living",
    image: "https://lh3.googleusercontent.com/d/1wxERswiDcH9N1KMiw4sdQ6Z00HDCkPIz",
    link: "/services",
    tag: "SMART EXECUTION",
  },
];

export const DEFAULT_DESIGN_IDEAS: DesignIdeasConfig = {
  livingRoom: {
    title: "Living Room",
    badge: "LIVING ROOM",
    image: "https://lh3.googleusercontent.com/d/1Du9bv87hjZ8ySVHnckG5lSL1xQjvxogE",
    caption: "Double-height living pavilion with silver travertine and low-slung seating",
  },
  masterBedroom: {
    title: "Master Bedroom",
    badge: "MASTER BEDROOM",
    image: "https://lh3.googleusercontent.com/d/18ZSfvj53ZvlAwj7l6-7la5FHHXcbadWg",
    caption: "Calm bedroom sanctuary detailed in fumed oak, fluted panels, and raw linen",
  },
  lighting: {
    title: "Ceiling & Lighting",
    badge: "CEILING & LIGHTING",
    image: "https://lh3.googleusercontent.com/d/1wxERswiDcH9N1KMiw4sdQ6Z00HDCkPIz",
    caption: "Concealed architectural cove profiles and 2400K warm ambient lighting",
  },
  signatureLounge: {
    title: "Signature Lounge",
    badge: "SIGNATURE LOUNGE",
    image: "https://lh3.googleusercontent.com/d/1xU2lFKRsSmMckhy3W_hGC9h8jL0jcgz5",
    caption: "Sunlit living space with garden views and custom velvet seating",
  },
  kitchen: {
    title: "Kitchen",
    badge: "KITCHEN",
    image: "https://lh3.googleusercontent.com/d/1YXSBTgbi5JUhDBtEQzQALMB_e3PAGd8r",
    caption: "Minimalist modular kitchen with quartzite island and fluted cabinetry",
  },
  wardrobe: {
    title: "Wardrobe & Dressing",
    badge: "WARDROBE & DRESSING",
    image: "https://lh3.googleusercontent.com/d/13MLCbdqy_mWAY2Rg1EYFWOh9iO38Wvwu",
    caption: "Full-height tinted glass wardrobes with integrated warm sensor lighting",
  },
};

export const DEFAULT_DELIVERED_HOMES: DeliveredHomeItem[] = [
  {
    title: "Modern 4 BHK Penthouse",
    location: "Bengaluru",
    area: "5,800 sq ft",
    image: "https://lh3.googleusercontent.com/d/1Du9bv87hjZ8ySVHnckG5lSL1xQjvxogE",
    slug: "altamount-penthouse",
  },
  {
    title: "Contemporary 4 BHK Sky Villa",
    location: "Mumbai",
    area: "6,400 sq ft",
    image: "https://lh3.googleusercontent.com/d/18ZSfvj53ZvlAwj7l6-7la5FHHXcbadWg",
    slug: "oberoi-sea-facing-duplex",
  },
  {
    title: "Elegant Ancestral Estate",
    location: "Ahmedabad",
    area: "7,200 sq ft",
    image: "https://lh3.googleusercontent.com/d/1YXSBTgbi5JUhDBtEQzQALMB_e3PAGd8r",
    slug: "shah-courtyard-residence",
  },
  {
    title: "Coastal Sanctuary Villa",
    location: "Alibaug",
    area: "8,500 sq ft",
    image: "https://lh3.googleusercontent.com/d/1xU2lFKRsSmMckhy3W_hGC9h8jL0jcgz5",
    slug: "alibaug-coastal-villa",
  },
];

export const DEFAULT_GUARANTEES: GuaranteeItem[] = [
  {
    title: `${STUDIO_YEARS_EXPERIENCE} Years Experience`,
    description: "Designing residential, penthouse, and commercial interiors since 2011 with Principal-led oversight.",
  },
  {
    title: "Disciplined Project Delivery",
    description: "Structured scheduling and parallel off-site fabrication to ensure timely, stress-free handover.",
  },
  {
    title: "154+ Quality Checks",
    description: "Factory and on-site audit protocols inspecting millimeter joinery, laser levelling, and moisture resistance.",
  },
  {
    title: "Zero Hidden Costs",
    description: "Transparent, line-item Bill of Quantities (BOQ) locked before kickoff. What you see is what you pay.",
  },
];

export const DEFAULT_PROCESS_STEPS: ProcessStepHomeItem[] = [
  {
    step: "01",
    title: "Meet Your Architect",
    desc: "Discuss your floor plan, lifestyle nuances, and aesthetic aspirations at our experience studio or over a digital call.",
  },
  {
    step: "02",
    title: "3D Walkthrough & Final BOQ",
    desc: "Explore photorealistic 3D renders, tactile stone and timber samples, and a transparent fixed-scope BOQ proposal.",
  },
  {
    step: "03",
    title: "Off-Site CNC Fabrication",
    desc: "Precision factory pressing, laser edge-banding and strict on-site civil preparation running in parallel.",
  },
  {
    step: "04",
    title: "White-Glove Handover",
    desc: "154-point quality inspection, deep cleaning, and formal handover with complete as-built documentation.",
  },
];

export const DEFAULT_ARTICLES: ArticleItem[] = [
  {
    title: "Festive & Ambient Lighting: Traditional Brass, Modern Warmth and Low-Glare Luminaires",
    date: "Nov 2026",
    image: "https://lh3.googleusercontent.com/d/1wxERswiDcH9N1KMiw4sdQ6Z00HDCkPIz",
    readTime: "4 min read",
  },
  {
    title: "Kitchen Island vs. Parallel Layout: Choosing the Right Modular Flow for Your Apartment",
    date: "Nov 2026",
    image: "https://lh3.googleusercontent.com/d/1YXSBTgbi5JUhDBtEQzQALMB_e3PAGd8r",
    readTime: "5 min read",
  },
  {
    title: "Living Room Proportions: How to Blend Natural Stone, Low Seating & Afternoon Sunlight",
    date: "Oct 2026",
    image: "https://lh3.googleusercontent.com/d/1Du9bv87hjZ8ySVHnckG5lSL1xQjvxogE",
    readTime: "6 min read",
  },
  {
    title: "Storage Solutions & Walk-In Wardrobe Design Ideas for 2BHK and 3BHK Flats",
    date: "Oct 2026",
    image: "https://lh3.googleusercontent.com/d/18ZSfvj53ZvlAwj7l6-7la5FHHXcbadWg",
    readTime: "4 min read",
  },
];

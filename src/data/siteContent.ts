export interface PhaseMaterialSpec {
  category: string;
  options: string;
}

export interface ConstructionPhase {
  id: 'phase-1' | 'phase-2' | 'phase-3';
  number: string;
  shortLabel: string;
  title: string;
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  stages?: string[];
  highlights?: string[];
  materials?: PhaseMaterialSpec[];
  externalItems?: string[];
}

export interface InteriorPackage {
  id: '2bhk' | '3bhk';
  bhkValue: '2 BHK' | '3 BHK';
  kicker: string;
  headline: string;
  price: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  note: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const IMAGES = {
  heroVilla: '/src/assets/images/hero_luxury_villa_1796300049709.jpg',
  phase1: '/src/assets/images/phase1_construction_1796300052279.jpg',
  phase2: '/src/assets/images/phase2_finishes_1796300051379.jpg',
  phase3: '/src/assets/images/phase3_external_1796300054629.jpg',
  interior2Bhk: '/src/assets/images/interior_2bhk_1796300052396.jpg',
  interior3Bhk: '/src/assets/images/interior_3bhk_1796300051914.jpg',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Construction', href: '#construction' },
  { label: 'Interiors', href: '#interiors' },
  { label: 'Why Choose Us', href: '#why-choose-us' },
  { label: 'FAQs', href: '#faqs' },
] as const;

export const HERO_SERVICES = [
  'Complete Home Construction',
  'Premium Home Interiors',
  'End-to-End Project Management',
] as const;

export const TRUST_INDICATORS = [
  {
    id: 'experience',
    metric: '23+',
    label: 'Years Experience',
  },
  {
    id: 'projects',
    metric: '67+',
    label: 'Projects Completed',
  },
  {
    id: 'vastu',
    metric: '100%',
    label: 'Vastu Plan Design',
  },
  {
    id: 'reviews',
    metric: '5.0',
    label: 'Star Rated Google Review',
  },
] as const;

export const CONSTRUCTION_PHASES: ConstructionPhase[] = [
  {
    id: 'phase-1',
    number: '01',
    shortLabel: 'Phase 1',
    title: 'Complete Construction',
    headline: 'From Foundation to Structure',
    description:
      'Building a strong structural foundation with professional construction execution and quality materials.',
    image: IMAGES.phase1,
    imageAlt:
      'Modern residential home under structural RCC construction with concrete columns and slab formwork',
    ctaLabel: 'Explore Phase 1',
    stages: ['Foundation', 'Basement', 'Super Structure'],
    highlights: [
      'Strong Structure',
      'Quality Materials',
      'Skilled Workmanship',
      'Dedicated Supervision',
    ],
  },
  {
    id: 'phase-2',
    number: '02',
    shortLabel: 'Phase 2',
    title: 'Interior Finishes & Material Selection',
    headline: 'Your Choices. Our Execution.',
    description:
      'Select your preferred finishing materials, brands and specifications to create a home that reflects your style.',
    image: IMAGES.phase2,
    imageAlt:
      'Luxury honed marble countertop, brushed metallic gold faucet fixture, and fluted teak joinery',
    ctaLabel: 'Explore Phase 2',
    materials: [
      { category: 'Wall Tiles', options: 'Kajaria / Anuj / KAG' },
      { category: 'Flooring', options: 'Tiles / Marble / Granite' },
      {
        category: 'Plumbing Fittings',
        options: 'Metro / Waterman / Parryware / Jaquar',
      },
      { category: 'Electrical', options: 'Orbit / Finolex / Polycab' },
      { category: 'Switches', options: 'Anchor / Legrand / GM' },
      {
        category: 'Sink',
        options: 'SS 304 Single Bowl / Frankie / Quartz Sink',
      },
      { category: 'Windows', options: 'Aluminium / UPVC / Wood' },
      { category: 'Doors', options: 'Country Wood / Teak' },
      {
        category: 'Interior Painting',
        options: 'Asian Tractor Emulsion / Premium Emulsion / Royal Emulsion',
      },
      {
        category: 'Exterior Painting',
        options: 'Asian Ace / Apex / Apex Ultima',
      },
      {
        category: 'Safety Grills',
        options: 'Mild Steel (MS) / 304 Stainless Steel (SS)',
      },
      {
        category: 'Handrail',
        options: 'Mild Steel (MS) / 304 Stainless Steel (SS)',
      },
    ],
  },
  {
    id: 'phase-3',
    number: '03',
    shortLabel: 'Phase 3',
    title: 'External Works & Handover',
    headline: 'From External Works to a Complete Home',
    description:
      'Complete the essential external requirements and project specifications with professional coordination, quality execution and transparent estimation.',
    image: IMAGES.phase3,
    imageAlt:
      'Completed luxury villa entrance with stone-clad compound wall, matte black safety gate, and paved courtyard',
    ctaLabel: 'Explore Phase 3',
    externalItems: [
      'Borewell Depth & Water Pump',
      'EB Service – Single Phase / Three Phase',
      'Changeover – Manual / Automatic',
      'Compound Wall – Standard / Premium Finish',
      'Filling & Flooring Around Building',
      'Septic Tank',
      'RCC Water Sump',
      'Safety Grill Gates',
    ],
    highlights: [
      'End-to-End Ownership',
      'Dedicated Supervision',
      'Quality Execution',
      'On-Time Handover',
    ],
  },
];

export const INTERIOR_PACKAGES: InteriorPackage[] = [
  {
    id: '2bhk',
    bhkValue: '2 BHK',
    kicker: '2 BHK Interiors',
    headline: 'Complete 2 BHK Interiors',
    price: '₹3,00,000',
    ctaLabel: 'Get 2 BHK Interior Quote',
    image: IMAGES.interior2Bhk,
    imageAlt:
      'Contemporary luxury 2 BHK living room and open modular kitchen with warm ivory walls and cove lighting',
    note: 'Detailed layout, material finishes, and customised scope are finalised during your free site consultation.',
  },
  {
    id: '3bhk',
    bhkValue: '3 BHK',
    kicker: '3 BHK Interiors',
    headline: 'Complete 3 BHK Interiors',
    price: '₹5,00,000',
    ctaLabel: 'Get 3 BHK Interior Quote',
    image: IMAGES.interior3Bhk,
    imageAlt:
      'Expansive luxury 3 BHK living and dining suite with fluted teak paneling, brass accents, and marble floor',
    note: 'Detailed layout, material finishes, and customised scope are finalised during your free site consultation.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    number: '01',
    title: '20+ Years of Experience',
    description:
      'Two decades of practical residential construction and interior execution expertise across diverse home builds.',
  },
  {
    number: '02',
    title: 'Quality Brand Materials',
    description:
      'ISI certified structural supplies paired with leading finishing brands chosen directly with you in Phase 2.',
  },
  {
    number: '03',
    title: 'Skilled Labourship',
    description:
      'Experienced masons, carpenters, electricians, and finishing craftsmen working to disciplined architectural standards.',
  },
  {
    number: '04',
    title: 'Dedicated Project Supervision',
    description:
      'Consistent on-site engineering oversight from foundation layout through finishing and external works.',
  },
  {
    number: '05',
    title: 'Transparent Estimation Process',
    description:
      'Clear, itemised project estimations tailored to your plot dimensions, built-up area, and chosen specifications.',
  },
  {
    number: '06',
    title: 'On-Time Project Coordination & Handover',
    description:
      'Structured phase-by-phase scheduling under one team so your move-in stays coordinated and predictable.',
  },
] as const;

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What are the three phases of home construction?',
    answer:
      'Our construction journey is structured into three clear phases: Phase 1 covers Complete Construction (Foundation, Basement, and Super Structure), Phase 2 covers Interior Finishes & Material Selection, and Phase 3 covers External Works & Handover.',
  },
  {
    id: 'faq-2',
    question: 'What is included in Phase 1?',
    answer:
      'Phase 1 focuses on building a strong structural core—covering Foundation, Basement, and Super Structure—executed with quality materials, skilled workmanship, and dedicated supervision.',
  },
  {
    id: 'faq-3',
    question: 'Can I select my own brands and materials in Phase 2?',
    answer:
      'Yes. In Phase 2, you choose your preferred finishing materials and brands across wall tiles, flooring, plumbing fittings, electricals, switches, kitchen sinks, windows, doors, interior and exterior paints, safety grills, and handrails.',
  },
  {
    id: 'faq-4',
    question: 'What are the external works included in Phase 3?',
    answer:
      'Phase 3 covers essential external requirements including borewell depth & water pump, EB service (Single Phase or Three Phase), manual or automatic changeover, compound wall (Standard or Premium finish), filling & flooring around the building, septic tank, RCC water sump, and safety grill gates.',
  },
  {
    id: 'faq-5',
    question: 'How is the final construction estimation calculated?',
    answer:
      'Your personalised estimation is calculated after our site visit based on your plot area, planned built-up area, property type, structural needs, chosen Phase 2 finishing brands, and Phase 3 external works.',
  },
  {
    id: 'faq-6',
    question: 'Is the site visit free?',
    answer:
      'Yes, your initial site visit and personalised project estimation consultation with the VR Designers team is completely free.',
  },
  {
    id: 'faq-7',
    question: 'Do you provide complete home interior services?',
    answer:
      'Yes. VR Designers offers complete home interior services—either independently for your existing home or seamlessly integrated with your new home construction.',
  },
  {
    id: 'faq-8',
    question: 'What is the price of 2 BHK interiors?',
    answer:
      'Our Complete 2 BHK Interiors package is listed at ₹3,00,000. You can request a 2 BHK Interior Quote through our booking form to review specifications tailored to your floor plan.',
  },
  {
    id: 'faq-9',
    question: 'What is the price of 3 BHK interiors?',
    answer:
      'Our Complete 3 BHK Interiors package is listed at ₹5,00,000. Book a free consultation to walk through the layout and finishing options for your home.',
  },
  {
    id: 'faq-10',
    question: 'How can I book a site visit?',
    answer:
      'Simply complete the Free Site Visit & Estimation form on this page with your contact details, project location, and preferred visit date. Our team will confirm your appointment promptly.',
  },
  {
    id: 'faq-11',
    question: 'Can I choose different specifications based on my budget?',
    answer:
      'Yes. Because Phase 2 offers multiple tiers of trusted brands and finishes—and Phase 3 external works are estimated transparently—you can tailor specifications to align with your expected budget.',
  },
  {
    id: 'faq-12',
    question: 'How can I get a customised project quotation?',
    answer:
      'Submit your plot area, built-up area, required service, and preferences via the Free Site Visit form. Following our site inspection and discussion of your brand choices, we prepare a detailed, transparent quotation.',
  },
];

export const BUSINESS_CONTACT = {
  whatsappNumber:
    (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '') || '',
  phoneDisplay:
    (import.meta.env.VITE_BUSINESS_PHONE as string | undefined) || '+91 98XXX XXXXX (Update via .env)',
  emailDisplay:
    (import.meta.env.VITE_BUSINESS_EMAIL as string | undefined) || 'hello@vrdesigners.in',
  addressDisplay:
    (import.meta.env.VITE_BUSINESS_ADDRESS as string | undefined) ||
    'VR Designers Studio, Architecture & Interiors Office',
};

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  if (BUSINESS_CONTACT.whatsappNumber) {
    return `https://wa.me/${BUSINESS_CONTACT.whatsappNumber}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

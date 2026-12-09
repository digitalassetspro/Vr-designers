import {
  ArrowRight,
  Award,
  Building2,
  Check,
  Compass,
  Star,
} from 'lucide-react';
import { IMAGES, TRUST_INDICATORS } from '../data/siteContent';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onBookVisitClick: () => void;
  onExploreServicesClick: () => void;
}

const TRUST_ICON_MAP = {
  experience: Award,
  projects: Building2,
  vastu: Compass,
  reviews: Star,
} as const;

const HERO_TICK_POINTS = [
  'End-to-End Complete Ownership',
  'Branded ISI Certified Materials Selection',
  'Dedicated Engineer & Skilled Labourship',
  '100% Personalized Vastu Plan & Design',
] as const;

export function HeroSection({
  onBookVisitClick,
  onExploreServicesClick,
}: HeroSectionProps) {
  return (
    <>
      <section
        id="home"
        className="relative overflow-hidden bg-[#061B3A] text-[#FAF7F0]"
      >
        {/* Full-bleed luxury villa architectural photograph with measured navy scrim */}
        <div className="absolute inset-0">
          <ResilientImage
            src={IMAGES.heroVilla}
            alt="Contemporary luxury Indian residential villa designed and built by VR Designers at golden twilight"
            loading="eager"
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061B3A]/95 via-[#061B3A]/84 to-[#061B3A]/45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#061B3A] via-transparent to-[#061B3A]/35"
          />
        </div>

        {/* Subtle architectural metallic gold hairline framing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D9A52E]/50 to-transparent"
        />

        <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
          <div className="max-w-2xl">
            {/* Quiet unboxed architectural kicker */}
            <p className="text-[0.85rem] font-medium tracking-[0.04em] text-[#D9A52E] mb-3.5">
              Architecture <span aria-hidden="true" className="mx-2 text-[#D9A52E]/55">·</span> Construction{' '}
              <span aria-hidden="true" className="mx-2 text-[#D9A52E]/55">·</span> Interiors
            </p>

            {/* Primary Hero Headline with smooth animated gradient on Home Construction */}
            <h1 className="font-display text-[clamp(2.2rem,4.3vw,3.65rem)] font-bold leading-[1.09] tracking-[-0.025em] text-[#FAF7F0]">
              Quality{' '}
              <span className="text-gold-gradient-flow">Home Construction</span>{' '}
              in Chennai
            </h1>

            {/* Compact Pricing Subheadline */}
            <p className="mt-3 font-display text-[1.1rem] sm:text-[1.25rem] font-medium text-[#FAF7F0]/92">
              Starts from{' '}
              <span className="font-bold tabular-nums text-[#F5D376]">₹1859/sq.ft</span>
            </p>

            {/* Four Key Value Tick Points */}
            <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {HERO_TICK_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-[0.94rem] sm:text-[0.97rem] font-medium leading-snug text-[#FAF7F0]/90"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D9A52E]/20 text-[#F3CD68]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onBookVisitClick}
                className="cta-gold-shimmer inline-flex items-center justify-center gap-2.5 rounded-lg px-7 py-3.5 text-[0.95rem] font-bold text-[#061B3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F0]"
              >
                <span>Get Instant Quotation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreServicesClick}
                className="cta-navy-shimmer inline-flex items-center justify-center rounded-lg border border-[#D9A52E]/45 px-7 py-3.5 text-[0.95rem] font-semibold text-[#FAF7F0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A52E]"
              >
                Explore Our Services
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Sleek Horizontal 4-Metric Trust Strip immediately below the Hero */}
      <section
        aria-label="VR Designers Trust Highlights"
        className="border-b border-[#E5DEC9] bg-[#FFFFFF]"
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8 py-5 sm:py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-xl border border-[#E5DEC9] bg-[#E5DEC9]">
            {TRUST_INDICATORS.map((item) => {
              const Icon = TRUST_ICON_MAP[item.id];
              const isStar = item.id === 'reviews';
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3.5 bg-[#FAF7F0] px-4 py-4 sm:px-6 sm:py-4.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#061B3A] text-[#D9A52E]">
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={1.75}
                      fill={isStar ? '#D9A52E' : 'none'}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <span className="block font-display text-[1.25rem] sm:text-[1.4rem] font-bold tracking-[-0.02em] tabular-nums text-[#061B3A]">
                      {item.metric}
                    </span>
                    <span className="mt-0.5 block text-[0.78rem] sm:text-[0.84rem] font-semibold text-[#061B3A]/78">
                      {item.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

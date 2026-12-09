import { ArrowRight } from 'lucide-react';
import { INTERIOR_PACKAGES, type InteriorPackage } from '../data/siteContent';
import { ResilientImage } from './ResilientImage';

interface InteriorsSectionProps {
  onSelectInteriorQuote: (pkg: InteriorPackage) => void;
}

export function InteriorsSection({
  onSelectInteriorQuote,
}: InteriorsSectionProps) {
  return (
    <section
      id="interiors"
      className="border-y border-[#E5DEC9] bg-[#FFFFFF] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[0.85rem] font-semibold tracking-[0.04em] text-[#9A7012]">
              Home Interiors · Fixed Package Pricing
            </p>
            <h2 className="mt-2.5 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B3A]">
              Beautiful Interiors. Transparent Pricing.
            </h2>
            <p className="mt-4 text-[1.05rem] leading-[1.65] text-[#061B3A]/75">
              Premium home interiors designed to complement your lifestyle.
            </p>
          </div>

          <p className="text-sm text-[#061B3A]/65 max-w-sm">
            Available as a standalone interior service or seamlessly coordinated with your home construction.
          </p>
        </div>

        {/* Two Luxury Ivory Pricing Cards */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {INTERIOR_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#D9A52E]/45 bg-[#FAF7F0] shadow-xs transition-all duration-200 hover:border-[#D9A52E] hover:shadow-md"
            >
              {/* Modern Interior Photography */}
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#061B3A]">
                <ResilientImage
                  src={pkg.image}
                  alt={pkg.imageAlt}
                  fallbackLabel={pkg.headline}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              {/* Card Content */}
              <div className="flex flex-1 flex-col justify-between p-7 sm:p-9">
                <div>
                  <p className="text-xs font-semibold tracking-[0.05em] text-[#9A7012]">
                    {pkg.kicker}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E5DEC9] pb-6">
                    <h3 className="font-display text-[1.65rem] sm:text-[1.85rem] font-bold leading-tight text-[#061B3A]">
                      {pkg.headline}
                    </h3>
                    <div className="text-left sm:text-right">
                      <span className="block font-display text-[2rem] sm:text-[2.35rem] font-bold leading-none tabular-nums text-[#9A7012]">
                        {pkg.price}
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 text-[0.95rem] leading-[1.65] text-[#061B3A]/75">
                    {pkg.note}
                  </p>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onSelectInteriorQuote(pkg)}
                    className="cta-navy-shimmer inline-flex w-full items-center justify-center gap-2.5 rounded-lg px-6 py-3.5 text-[0.95rem] font-semibold text-[#FAF7F0] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A52E]"
                  >
                    <span>{pkg.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 text-[#D9A52E]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

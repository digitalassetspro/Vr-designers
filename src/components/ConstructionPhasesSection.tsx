import { useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  KeyRound,
  Layers,
} from 'lucide-react';
import {
  CONSTRUCTION_PHASES,
  type ConstructionPhase,
} from '../data/siteContent';
import { ResilientImage } from './ResilientImage';

interface ConstructionPhasesSectionProps {
  onSelectServiceForBooking: (service: string, note?: string) => void;
}

const PHASE_ICONS = {
  'phase-1': Building2,
  'phase-2': Layers,
  'phase-3': KeyRound,
} as const;

export function ConstructionPhasesSection({
  onSelectServiceForBooking,
}: ConstructionPhasesSectionProps) {
  const [activePhaseId, setActivePhaseId] = useState<ConstructionPhase['id']>('phase-2');
  const explorerRef = useRef<HTMLDivElement>(null);

  const activePhase =
    CONSTRUCTION_PHASES.find((phase) => phase.id === activePhaseId) ??
    CONSTRUCTION_PHASES[1];

  const handleExplorePhase = (phaseId: ConstructionPhase['id']) => {
    setActivePhaseId(phaseId);
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <section
      id="construction"
      className="bg-[#FAF7F0] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <p className="text-[0.85rem] font-semibold tracking-[0.04em] text-[#9A7012]">
            Three-Phase Construction Methodology
          </p>
          <h2 className="mt-2.5 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B3A]">
            Complete Home Construction
          </h2>
          <p className="mt-4 text-[1.05rem] leading-[1.65] text-[#061B3A]/75">
            Three structured phases. One complete home. One dedicated team.
          </p>
        </div>

        {/* 3-Column Architectural Phase Cards */}
        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {CONSTRUCTION_PHASES.map((phase) => {
            const Icon = PHASE_ICONS[phase.id];
            const isSelected = activePhaseId === phase.id;

            return (
              <article
                key={phase.id}
                className={`flex flex-col overflow-hidden rounded-2xl bg-[#FFFFFF] border transition-all duration-200 ${
                  isSelected
                    ? 'border-[#D9A52E] shadow-md'
                    : 'border-[#E5DEC9] shadow-xs hover:border-[#D9A52E]/65'
                }`}
              >
                {/* Architectural Thumbnail */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#061B3A]">
                  <ResilientImage
                    src={phase.image}
                    alt={phase.imageAlt}
                    fallbackLabel={`${phase.shortLabel} — ${phase.title}`}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061B3A]/75 to-transparent"
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[#FAF7F0]">
                    <span className="font-display text-sm font-semibold tracking-[0.04em] tabular-nums text-[#D9A52E]">
                      Phase {phase.number}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#061B3A]/85 border border-[#D9A52E]/45 text-[#D9A52E]">
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="text-[0.8rem] font-semibold text-[#9A7012]">
                    {phase.title}
                  </p>
                  <h3 className="mt-1.5 font-display text-[1.4rem] font-bold leading-snug text-[#061B3A]">
                    {phase.headline}
                  </h3>
                  <p className="mt-3 text-[0.95rem] leading-[1.6] text-[#061B3A]/75">
                    {phase.description}
                  </p>

                  {/* Phase-Specific Summary List */}
                  <div className="mt-6 flex-1 border-t border-[#E5DEC9] pt-5">
                    {phase.id === 'phase-1' && (
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-semibold text-[#061B3A]/60">
                            Core Construction Stages
                          </p>
                          <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#061B3A]">
                            {phase.stages?.map((stage, idx) => (
                              <span key={stage} className="inline-flex items-center">
                                {idx > 0 && (
                                  <span
                                    aria-hidden="true"
                                    className="mr-2 text-[#D9A52E]"
                                  >
                                    ·
                                  </span>
                                )}
                                {stage}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-[#061B3A]/60">
                            Key Highlights
                          </p>
                          <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {phase.highlights?.map((item) => (
                              <li
                                key={item}
                                className="flex items-center gap-2 text-[0.85rem] font-medium text-[#061B3A]/85"
                              >
                                <Check
                                  className="h-4 w-4 shrink-0 text-[#D9A52E]"
                                  strokeWidth={2.2}
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {phase.id === 'phase-2' && (
                      <div>
                        <p className="text-xs font-semibold text-[#061B3A]/60">
                          12 Curated Material &amp; Brand Categories
                        </p>
                        <ul className="mt-2.5 space-y-2 text-[0.85rem] text-[#061B3A]/85">
                          {phase.materials?.slice(0, 5).map((mat) => (
                            <li
                              key={mat.category}
                              className="flex items-baseline justify-between gap-3 border-b border-[#F3EEE2] pb-1.5 last:border-b-0"
                            >
                              <span className="font-semibold text-[#061B3A] shrink-0">
                                {mat.category}
                              </span>
                              <span className="text-right text-[0.8rem] text-[#061B3A]/70 truncate">
                                {mat.options}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2.5 text-xs font-medium text-[#9A7012]">
                          + 7 more categories including Windows, Doors, Painting, Grills &amp; Handrails
                        </p>
                      </div>
                    )}

                    {phase.id === 'phase-3' && (
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs font-semibold text-[#061B3A]/60">
                            Essential External Specifications
                          </p>
                          <ul className="mt-2.5 space-y-1.5 text-[0.85rem] text-[#061B3A]/85">
                            {phase.externalItems?.slice(0, 4).map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A52E]"
                                  strokeWidth={2.2}
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                          <p className="mt-2 text-xs font-medium text-[#9A7012]">
                            + Filling &amp; Flooring, Septic Tank, RCC Water Sump &amp; Safety Grill Gates
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-[#061B3A]/70 pt-1">
                          {phase.highlights?.map((item, idx) => (
                            <span key={item}>
                              {idx > 0 && (
                                <span aria-hidden="true" className="mr-3 text-[#D9A52E]">
                                  ·
                                </span>
                              )}
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer Action */}
                  <div className="mt-6 pt-2">
                    <button
                      type="button"
                      onClick={() => handleExplorePhase(phase.id)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061B3A] ${
                        isSelected
                          ? 'cta-navy-shimmer text-[#FAF7F0]'
                          : 'border border-[#061B3A]/20 bg-[#FAF7F0] text-[#061B3A] hover:border-[#D9A52E] hover:bg-[#061B3A] hover:text-[#FAF7F0]'
                      }`}
                    >
                      <span>{phase.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Full Interactive Phase Specification Breakdown Panel */}
        <div
          ref={explorerRef}
          className="mt-12 rounded-2xl border border-[#D9A52E]/40 bg-[#FFFFFF] p-6 sm:p-8 lg:p-10 shadow-xs"
        >
          <div className="flex flex-col gap-5 border-b border-[#E5DEC9] pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#9A7012]">
                Detailed Scope &amp; Brand Specifications
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#061B3A]">
                {activePhase.shortLabel} — {activePhase.title}
              </h3>
            </div>

            {/* Interactive Segmented Tab Control */}
            <div
              role="tablist"
              aria-label="Construction phase specifications"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[#FAF7F0] p-1.5 border border-[#E5DEC9]"
            >
              {CONSTRUCTION_PHASES.map((phase) => {
                const selected = phase.id === activePhaseId;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActivePhaseId(phase.id)}
                    className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061B3A] ${
                      selected
                        ? 'bg-[#061B3A] text-[#FAF7F0]'
                        : 'text-[#061B3A]/75 hover:text-[#061B3A]'
                    }`}
                  >
                    {phase.shortLabel}: {phase.id === 'phase-1' ? 'Structure' : phase.id === 'phase-2' ? 'Materials' : 'External Works'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Phase Details */}
          <div className="mt-7">
            {activePhase.id === 'phase-1' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <h4 className="font-display text-xl font-bold text-[#061B3A]">
                    {activePhase.headline}
                  </h4>
                  <p className="mt-3 text-[0.95rem] leading-[1.65] text-[#061B3A]/75">
                    {activePhase.description}
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {activePhase.highlights?.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2.5 rounded-xl bg-[#FAF7F0] px-4 py-3 text-sm font-semibold text-[#061B3A]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#D9A52E]" strokeWidth={2.2} aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {activePhase.stages?.map((stage, index) => (
                    <div
                      key={stage}
                      className="rounded-xl border border-[#E5DEC9] bg-[#FAF7F0]/65 p-5"
                    >
                      <span className="font-display text-xs font-bold tabular-nums text-[#9A7012]">
                        Stage 0{index + 1}
                      </span>
                      <h5 className="mt-2 font-display text-lg font-bold text-[#061B3A]">
                        {stage}
                      </h5>
                      <p className="mt-2 text-sm leading-relaxed text-[#061B3A]/70">
                        {index === 0 &&
                          'Site marking, excavation, and engineered footing execution for long-term structural stability.'}
                        {index === 1 &&
                          'Plinth beam construction, damp-proof course, and plinth-level structural elevation.'}
                        {index === 2 &&
                          'Precision RCC columns, beams, brickwork, slabs, and plastering under continuous supervision.'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePhase.id === 'phase-2' && (
              <div>
                <p className="text-[0.95rem] leading-[1.6] text-[#061B3A]/75 max-w-3xl">
                  {activePhase.description} Compare and combine trusted ISI certified and leading
                  architectural brands across all 12 finishing categories:
                </p>

                <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-0 md:grid-cols-2 border-t border-[#E5DEC9]">
                  {activePhase.materials?.map((spec, index) => (
                    <div
                      key={spec.category}
                      className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 border-b border-[#E5DEC9] py-3.5"
                    >
                      <span className="text-sm font-semibold text-[#061B3A] shrink-0">
                        <span className="mr-2.5 text-xs font-semibold tabular-nums text-[#9A7012]">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {spec.category}
                      </span>
                      <span className="text-sm text-[#061B3A]/75 sm:text-right">
                        {spec.options}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePhase.id === 'phase-3' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <h4 className="font-display text-xl font-bold text-[#061B3A]">
                    {activePhase.headline}
                  </h4>
                  <p className="mt-3 text-[0.95rem] leading-[1.65] text-[#061B3A]/75">
                    {activePhase.description}
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {activePhase.highlights?.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2.5 rounded-xl bg-[#FAF7F0] px-4 py-3 text-sm font-semibold text-[#061B3A]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#D9A52E]" strokeWidth={2.2} aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activePhase.externalItems?.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0]/60 px-4 py-3.5"
                    >
                      <span className="mt-0.5 text-xs font-bold tabular-nums text-[#9A7012]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-medium text-[#061B3A]">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action bar inside specification explorer */}
            <div className="mt-8 flex flex-col gap-4 border-t border-[#E5DEC9] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#061B3A]/75">
                Want a tailored cost breakdown covering all three construction phases for your plot?
              </p>
              <button
                type="button"
                onClick={() =>
                  onSelectServiceForBooking(
                    'Complete Home Construction',
                    `Interested in detailed estimation for ${activePhase.shortLabel} (${activePhase.title}).`,
                  )
                }
                className="cta-gold-shimmer inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-bold text-[#061B3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061B3A]"
              >
                <span>Get Instant Quotation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

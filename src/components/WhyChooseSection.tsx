import {
  Award,
  CalendarCheck2,
  ClipboardCheck,
  FileSpreadsheet,
  HardHat,
  ShieldCheck,
} from 'lucide-react';
import { WHY_CHOOSE_ITEMS } from '../data/siteContent';

const FEATURE_ICONS = [
  Award,
  ShieldCheck,
  HardHat,
  ClipboardCheck,
  FileSpreadsheet,
  CalendarCheck2,
] as const;

export function WhyChooseSection() {
  return (
    <section
      id="why-choose-us"
      className="relative overflow-hidden bg-[#061B3A] py-20 sm:py-24 lg:py-28 text-[#FAF7F0]"
    >
      {/* Subtle architectural blueprint grid & gold top border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 architectural-grid opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D9A52E]/55 to-transparent"
      />

      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Heading */}
        <div className="max-w-2xl">
          <p className="text-[0.85rem] font-semibold tracking-[0.04em] text-[#D9A52E]">
            The VR Designers Standard
          </p>
          <h2 className="mt-2.5 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#FAF7F0]">
            Why Homeowners Choose VR Designers
          </h2>
          <p className="mt-4 text-[1.02rem] leading-[1.65] text-[#FAF7F0]/78 tracking-[0.005em]">
            Every residence is guided by disciplined engineering, verified material sourcing, and
            single-team accountability from foundation to handover.
          </p>
        </div>

        {/* 6-Card Architectural Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_ITEMS.map((item, idx) => {
            const Icon = FEATURE_ICONS[idx];
            return (
              <div
                key={item.number}
                className="flex flex-col rounded-2xl border border-[#D9A52E]/25 bg-[#0B2852]/85 p-7 transition-colors duration-200 hover:border-[#D9A52E]/65"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9A52E]/35 bg-[#061B3A] text-[#D9A52E]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <span className="font-display text-sm font-semibold tabular-nums text-[#D9A52E]/85">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-[1.2rem] font-bold leading-snug text-[#FAF7F0]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[0.93rem] leading-[1.65] text-[#FAF7F0]/76 tracking-[0.005em]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

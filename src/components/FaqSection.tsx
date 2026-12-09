import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/siteContent';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faqs"
      className="bg-[#FAF7F0] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Sticky Editorial Heading Column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="text-[0.85rem] font-semibold tracking-[0.04em] text-[#9A7012]">
                Common Questions
              </p>
              <h2 className="mt-2.5 font-display text-[clamp(2rem,3.2vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B3A]">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-[0.98rem] leading-[1.65] text-[#061B3A]/75">
                Clear answers about our three-phase construction workflow, material selection,
                interior packages, and free site visit estimation process.
              </p>
            </div>
          </div>

          {/* 12-Item Accessible Accordion */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-[#E5DEC9] rounded-2xl border border-[#E5DEC9] bg-[#FFFFFF]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openId === item.id;
                const panelId = `${item.id}-panel`;
                const buttonId = `${item.id}-button`;

                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="flex w-full items-center justify-between gap-5 px-6 py-5 text-left transition-colors hover:bg-[#FAF7F0]/60 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#061B3A]"
                      >
                        <span className="flex items-baseline gap-3.5">
                          <span className="text-xs font-semibold tabular-nums text-[#9A7012]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display text-[1.03rem] font-semibold leading-snug text-[#061B3A]">
                            {item.question}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#9A7012] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>

                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="px-6 pb-5 pl-[3.65rem] text-[0.95rem] leading-[1.68] text-[#061B3A]/78"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

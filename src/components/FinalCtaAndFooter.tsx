import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import {
  BUSINESS_CONTACT,
  NAV_LINKS,
  buildWhatsAppUrl,
} from '../data/siteContent';
import { BrandLogo } from './BrandLogo';

interface FinalCtaAndFooterProps {
  onBookVisitClick: () => void;
}

export function FinalCtaAndFooter({
  onBookVisitClick,
}: FinalCtaAndFooterProps) {
  const whatsAppHref = buildWhatsAppUrl(
    'Hello VR Designers, I would like to book a free site visit and project estimation.',
  );

  return (
    <>
      {/* Full-Width Navy & Gold Final CTA Section */}
      <section className="relative overflow-hidden bg-[#061B3A] py-20 sm:py-24 text-[#FAF7F0]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 architectural-grid opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D9A52E]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#D9A52E]/50 to-transparent"
        />

        <div className="relative mx-auto max-w-[920px] px-5 sm:px-8 text-center">
          <p className="font-display text-sm sm:text-base font-semibold tracking-[0.06em] text-[#D9A52E]">
            Plan. Build. Design. Complete.
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.15rem,4vw,3.35rem)] font-bold leading-[1.1] tracking-[-0.02em] text-[#FAF7F0]">
            Your Dream Home Starts Here.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[1.05rem] leading-[1.65] text-[#FAF7F0]/80">
            Let VR Designers take care of your home construction and interiors journey.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onBookVisitClick}
              className="cta-gold-shimmer inline-flex items-center justify-center gap-2.5 rounded-lg px-8 py-4 text-[0.95rem] font-bold tracking-[0.02em] text-[#061B3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF7F0]"
            >
              <span>Get Instant Quotation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Structured Footer */}
      <footer className="bg-[#041329] text-[#FAF7F0]/80">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <a href="#home" aria-label="VR Designers Home" className="inline-flex">
                <BrandLogo variant="on-dark" size="footer" />
              </a>
              <p className="mt-5 max-w-sm text-sm leading-[1.7] text-[#FAF7F0]/70">
                Complete Home Construction &amp; Interiors — from architectural planning,
                structural execution, and material selection to external works and final handover.
              </p>

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2.5 rounded-lg border border-[#D9A52E]/50 bg-[#0B2852]/70 px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] transition-colors hover:border-[#D9A52E] hover:text-[#D9A52E] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-[#D9A52E]" aria-hidden="true" />
                <span>WhatsApp Consultation</span>
              </a>
            </div>

            {/* Navigation Column */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-sm font-semibold text-[#FAF7F0]">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-[#FAF7F0]/72 transition-colors hover:text-[#D9A52E]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services Column */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-sm font-semibold text-[#FAF7F0]">
                Construction &amp; Interiors
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#FAF7F0]/72">
                <li>
                  <a href="#construction" className="hover:text-[#D9A52E] transition-colors">
                    Phase 1 — Complete Construction
                  </a>
                </li>
                <li>
                  <a href="#construction" className="hover:text-[#D9A52E] transition-colors">
                    Phase 2 — Finishes &amp; Material Selection
                  </a>
                </li>
                <li>
                  <a href="#construction" className="hover:text-[#D9A52E] transition-colors">
                    Phase 3 — External Works &amp; Handover
                  </a>
                </li>
                <li>
                  <a href="#interiors" className="hover:text-[#D9A52E] transition-colors">
                    Complete 2 BHK Interiors (₹3,00,000)
                  </a>
                </li>
                <li>
                  <a href="#interiors" className="hover:text-[#D9A52E] transition-colors">
                    Complete 3 BHK Interiors (₹5,00,000)
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Column */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-sm font-semibold text-[#FAF7F0]">
                Contact
              </h3>
              <ul className="mt-4 space-y-3.5 text-sm text-[#FAF7F0]/75">
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A52E]" aria-hidden="true" />
                  <span>{BUSINESS_CONTACT.phoneDisplay}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A52E]" aria-hidden="true" />
                  <span>{BUSINESS_CONTACT.emailDisplay}</span>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A52E]" aria-hidden="true" />
                  <span>{BUSINESS_CONTACT.addressDisplay}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Row */}
          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-7 text-xs text-[#FAF7F0]/55 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} VR Designers — Construction &amp; Interiors. All rights reserved.</p>
            <p>Architecture · Construction · Interiors</p>
          </div>
        </div>
      </footer>
    </>
  );
}

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ConstructionPhasesSection } from './components/ConstructionPhasesSection';
import { InteriorsSection } from './components/InteriorsSection';
import {
  SiteVisitFormSection,
  type QuotationPrefill,
} from './components/SiteVisitFormSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { FaqSection } from './components/FaqSection';
import { FinalCtaAndFooter } from './components/FinalCtaAndFooter';
import type { InteriorPackage } from './data/siteContent';

export default function App() {
  const [quotationPrefill, setQuotationPrefill] = useState<QuotationPrefill | null>(null);
  const [formHighlightToken, setFormHighlightToken] = useState<number>(0);

  const scrollToElement = (selector: string) => {
    const target = document.querySelector(selector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const triggerQuotationRedirect = () => {
    setFormHighlightToken(Date.now());
    scrollToElement('#site-visit-form');
  };

  const handleExploreServicesClick = () => {
    scrollToElement('#construction');
  };

  const handleSelectServiceForBooking = (service: string, note?: string) => {
    setQuotationPrefill({
      sourceNote: note || service,
      token: Date.now(),
    });
    triggerQuotationRedirect();
  };

  const handleSelectInteriorQuote = (pkg: InteriorPackage) => {
    setQuotationPrefill({
      constructionBudget:
        pkg.id === '2bhk'
          ? '2 BHK Interiors (₹3,00,000)'
          : '3 BHK Interiors (₹5,00,000)',
      sourceNote: `Requesting quote for ${pkg.headline} (${pkg.price}).`,
      token: Date.now(),
    });
    triggerQuotationRedirect();
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#061B3A]">
      <Navbar onBookVisitClick={triggerQuotationRedirect} />

      <main>
        <HeroSection
          onBookVisitClick={triggerQuotationRedirect}
          onExploreServicesClick={handleExploreServicesClick}
        />

        <ConstructionPhasesSection
          onSelectServiceForBooking={handleSelectServiceForBooking}
        />

        <InteriorsSection onSelectInteriorQuote={handleSelectInteriorQuote} />

        <SiteVisitFormSection
          prefill={quotationPrefill}
          highlightToken={formHighlightToken}
        />

        <WhyChooseSection />

        <FaqSection />
      </main>

      <FinalCtaAndFooter onBookVisitClick={triggerQuotationRedirect} />
    </div>
  );
}

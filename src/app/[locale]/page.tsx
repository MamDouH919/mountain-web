import { Ascent } from "@/components/home/ascent";
import { ClientTicker } from "@/components/home/client-ticker";
import { CtaSection } from "@/components/home/cta-section";
import { FeaturedWork } from "@/components/home/featured-work";
import { Hero } from "@/components/home/hero";
import { Manifesto } from "@/components/home/manifesto";
import { ServicesOverview } from "@/components/home/services-overview";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ClientTicker />
      <Manifesto />
      <ServicesOverview />
      <FeaturedWork />
      <Ascent className="px-6 py-20 sm:px-8 sm:py-28" />
      <CtaSection />
    </>
  );
}

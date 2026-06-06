import { Hero } from "@/components/landing/Hero";
import { PremiumSearch } from "@/components/landing/PremiumSearch";
import { RemoteRelocate } from "@/components/landing/RemoteRelocate";
import { FeaturedCities } from "@/components/landing/FeaturedCities";
import { ReelsPreview } from "@/components/landing/ReelsPreview";
import { Testimonials } from "@/components/landing/Testimonials";
import { TrustAndStats } from "@/components/landing/TrustAndStats";
import { AIMatch } from "@/components/landing/AIMatch";
import { Pricing } from "@/components/landing/Pricing";
import { SiteFooter } from "@/components/landing/SiteFooter";

export default function HomePage() {
  return (
    <>
      <Hero />
      <PremiumSearch />
      <RemoteRelocate />
      <FeaturedCities />
      <ReelsPreview />
      <TrustAndStats />
      <Testimonials />
      <AIMatch />
      <Pricing />
      <SiteFooter />
    </>
  );
}

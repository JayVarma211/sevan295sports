import { CommunityCta } from "@/components/home/community-cta";
import { Hero } from "@/components/home/hero";
import { PartnersSection } from "@/components/home/partners-section";
import { PlatformFeatures } from "@/components/home/platform-features";
import { WhatWeDeliver } from "@/components/home/what-we-deliver";
import { WhatWeDo } from "@/components/home/what-we-do";

export function HomePage() {
  return (
    <div>
      <Hero />
      <WhatWeDo />
      <WhatWeDeliver />
      <PlatformFeatures />
      <PartnersSection />
      <CommunityCta />
    </div>
  );
}

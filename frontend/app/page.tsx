import TheCrunchOfIndiaHero from "./components/TheCrunchOfIndiaHero";
import BrandStatementSection from "./components/BrandStatementSection";
import ShareTheCrunchSection from "./components/ShareTheCrunchSection";
import CrunchRainSection from "./components/CrunchRainSection";
import { pageMeta, SITE_DESCRIPTION } from "./site";

export const metadata = {
  ...pageMeta({
    title: "Roasted Gujarati Khakhra",
    description: SITE_DESCRIPTION,
    path: "/",
  }),
  title: { absolute: "EatHit Lite — Roasted Gujarati Khakhra | The Crunch of India" },
};

export default function Home() {
  return (
    <main className="relative w-full min-h-screen bg-[#F2F0E6] overflow-x-clip scroll-smooth">
      {/* 1. Hero Section Stage */}
      <div className="relative w-full h-screen h-[100svh] overflow-hidden">
        <TheCrunchOfIndiaHero />
      </div>

      {/* 2. Second Section: BAVET-Inspired Brand Statement with Dynamic Scroll Effect */}
      <BrandStatementSection />

      {/* 3. Third Section: Share The Crunch (Bavet-inspired Khakhra Plates & Stacked Typography) */}
      <ShareTheCrunchSection />

      {/* Closing finale: falling khakhra pile + footer */}
      <CrunchRainSection />
    </main>
  );
}


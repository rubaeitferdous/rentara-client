import Banner from "@/components/home/Banner";
import CategoriesSection from "@/components/home/CategoriesSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ReviewsSection from "@/components/home/ReviewsSection";
import OwnerCTA from "@/components/home/OwnerCTA";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Banner & Search Bar + Stats Strip */}
      <Banner />

      {/* 2. Explore by Industry (6 Categories) */}
      <CategoriesSection />

      {/* 3. Featured Equipment */}
      <FeaturedSection />

      {/* 4. How Rentara Works (#1F4D3A Full-Bleed Band) */}
      <HowItWorks />

      {/* 5. Why Rentara / Engineered for Reliable Performance */}
      <WhyChooseUs />

      {/* 6. Trusted by Field Professionals (4 Reviews) */}
      <ReviewsSection />

      {/* 7. Own Equipment Sitting Idle? (#C8F03C CTA Card) */}
      <OwnerCTA />
    </div>
  );
}

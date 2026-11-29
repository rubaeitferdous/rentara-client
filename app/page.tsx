import Banner from "@/components/home/Banner";
import FeaturedSection from "@/components/home/FeaturedSection";
import CategoriesSection from "@/components/home/CategoriesSection";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ReviewsSection from "@/components/home/ReviewsSection";
import OwnerCTA from "@/components/home/OwnerCTA";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Dark Telemetry Hero Banner */}
      <Banner />

      {/* 2. Featured Verified Equipment Grid */}
      <FeaturedSection />

      {/* 3. Industry Sectors & Owner Monetization Split */}
      <section className="py-6 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7">
            <CategoriesSection />
          </div>
          <div className="lg:col-span-5">
            <OwnerCTA />
          </div>
        </div>
      </section>

      {/* 4. How Rentara Works (4-Step Escrow Workflow) */}
      <HowItWorks />

      {/* 5. Why Choose Rentara */}
      <WhyChooseUs />

      {/* 6. Customer Reviews */}
      <ReviewsSection />
    </div>
  );
}

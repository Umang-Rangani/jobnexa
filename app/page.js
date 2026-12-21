import CTASection from "@/components/layout/CTASection";
import FeaturedJobs from "@/components/layout/FeaturedJobs";
import HeroSection from "@/components/layout/HeroSection";
import JobCategories from "@/components/layout/JobCategories";
import StatsSection from "@/components/layout/StatsSection";
import TopCompanies from "@/components/layout/TopCompanies";
import WhyChooseUs from "@/components/layout/WhyChooseUs";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <JobCategories />
      <FeaturedJobs />
      <TopCompanies />
      <StatsSection />
      <WhyChooseUs />
      <CTASection />
    </main>
  );
}

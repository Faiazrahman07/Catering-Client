import FeaturedPackages from "@/components/home/FeaturedPackages";
import HeroSection from "@/components/home/HeroSection";
import HomeSections from "@/components/home/HomeSections";

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturedPackages></FeaturedPackages>
      <HomeSections></HomeSections>
    </>
  );
}
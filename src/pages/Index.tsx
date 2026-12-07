import { usePageMetadata } from "@/seo";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import Footer from "@/components/Footer";

const Index = () => {
  usePageMetadata("/");

  return (
    <div className="min-h-screen bg-background">
      <Header activePage="designstudio" />
      <main>
        <HeroSection />
        <ServicesSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

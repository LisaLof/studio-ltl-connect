import heroImage from "@/assets/hero-image.jpg";

const HeroSection = () => {
  return (
    <section className="w-full animate-fade-in">
      {/* H1 Heading with proper spacing */}
      <div className="px-6 md:px-12 pt-hero-top pb-hero-bottom">
        <h1 className="font-heading font-bold text-h1 text-foreground max-w-3xl">
          Jag hjälper företag att ta rätt visuella beslut i rätt tid
        </h1>
      </div>
      
      {/* Full-width Hero Image */}
      <div className="w-full px-6 md:px-12">
        <img 
          src={heroImage} 
          alt="Designstudio med moodboard, färgprover och skissbok på ett träbord" 
          className="w-full h-auto object-cover rounded-lg"
          loading="eager"
        />
      </div>
      
      {/* Body Text below hero */}
      <div className="px-6 md:px-12 py-10">
        <p className="font-body text-body text-foreground max-w-body-text">
          Studio LTL är en oberoende designstudio i Skåne som erbjuder art direction, grafisk design, varumärkesutveckling och visuell kommunikation för företag.
        </p>
        <p className="font-body text-body text-foreground max-w-body-text mt-4">
          Jag hjälper dig med allt från visuell analys, strategi och konceptutveckling till logotyper, grafiska profiler, grafiska mallar, förpackningsdesign och hemsidor. Oavsett om du behöver ett sammanhållet visuellt koncept eller hjälp med ett enskilt designuppdrag anpassas lösningen efter ditt företags behov.
        </p>
      </div>
    </section>
  );
};

export default HeroSection;

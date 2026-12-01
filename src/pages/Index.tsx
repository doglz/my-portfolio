import { useState, useEffect } from "react";
import Lenis from "lenis";
import { useLanguage } from "@/contexts/LanguageContext";
import { VanteStudioBackdrop } from "@/components/vante/VanteStudioBackdrop";
import { VanteHeader } from "@/components/vante/VanteHeader";
import { VanteHero } from "@/components/vante/VanteHero";
import { VanteAboutAndServices } from "@/components/vante/VanteAboutAndServices";
import { FacetGlassContact } from "@/components/vante/FacetGlassContact";
import { ContactModal } from "@/components/portfolio/ContactModal";
import { FadeIn } from "@/components/portfolio/FadeIn";

const Index = () => {
  const { language } = useLanguage();
  const isEn = language === "en";
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    // Use native hardware-accelerated momentum scrolling on touch/mobile devices to avoid lag
    const isTouch =
      window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth < 768;
    if (isTouch) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const openContact = () => setContactOpen(true);

  return (
    <div className="vante-root relative min-h-screen bg-[#060608] text-[#f4f1ea]">
      {/* Global Optical Smoked-Glass Studio Backdrop */}
      <VanteStudioBackdrop />

      {/* Persistent Fixed Header */}
      <VanteHeader onOpenContact={openContact} />

      <main className="relative z-10">
        {/* 3D Scroll-Driven Project Ribbon Hero */}
        <VanteHero onOpenContact={openContact} />

        {/* 01 About & 02 Services */}
        <VanteAboutAndServices onOpenContact={openContact} />

        {/* 03 Contact & Minimalist Footer */}
        <section
          id="contato"
          className="relative bg-transparent border-t border-[rgba(244,241,234,0.14)] px-[18px] md:px-[32px] pt-24 md:pt-32 pb-10"
        >
          <div className="max-w-[1380px] mx-auto">
            <FadeIn y={20}>
              <div className="flex items-center justify-between pb-6 mb-12 md:mb-16 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
                <span>03 / {isEn ? "CONTACT" : "CONTATO"}</span>
                <span>{isEn ? "AVAILABLE FOR NEW PROJECTS" : "DISPONÍVEL PARA NOVOS PROJETOS"}</span>
              </div>
            </FadeIn>

            {/* 3D Facet Smoked-Glass Shattered Contact Slab */}
            <div className="mb-14">
              <FacetGlassContact onOpenContact={openContact} />
            </div>

            {/* Footer Hairline */}
            <footer className="border-t border-[rgba(244,241,234,0.14)] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#8d8b86]">
              <span>© {new Date().getFullYear()} DOUGLAS — FRONT-END &amp; UI/UX</span>
              <span>{isEn ? "DESIGNED WITH PRECISION" : "PRECISÃO EM CADA DETALHE"}</span>
            </footer>
          </div>
        </section>
      </main>

      {/* Discord Webhook Contact Modal */}
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
};

export default Index;

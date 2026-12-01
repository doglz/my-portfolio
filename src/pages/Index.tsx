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
    // Single clean Lenis instance on desktop for buttery, natural wheel inertia (native momentum on touch)
    const isTouch =
      window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth < 768;
    if (isTouch) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.85,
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

        {/* 03 Contact & Minimalist Footer — 03/CONTATO aligned right below header, card centered, footer centered */}
        <section
          id="contato"
          className="relative bg-transparent min-h-screen min-h-[100svh] flex flex-col justify-between px-[18px] md:px-[32px] pt-[82px] md:pt-[94px] pb-7"
        >
          <div className="w-full max-w-[1380px] mx-auto flex-1 flex flex-col justify-between">
            <FadeIn y={16}>
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
                <span>03 / {isEn ? "CONTACT" : "CONTATO"}</span>
                <span>{isEn ? "AVAILABLE FOR NEW PROJECTS" : "DISPONÍVEL PARA NOVOS PROJETOS"}</span>
              </div>
            </FadeIn>

            {/* 3D Facet Smoked-Glass Shattered Contact Slab — perfectly centered */}
            <div className="flex-1 flex items-center justify-center py-6">
              <FacetGlassContact onOpenContact={openContact} />
            </div>

            {/* Centered Footer */}
            <footer className="border-t border-[rgba(244,241,234,0.14)] pt-5 flex flex-col items-center justify-center text-center gap-1.5 font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#8d8b86]">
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

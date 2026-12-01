import { useState, useEffect } from "react";
import Lenis from "lenis";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { VanteHeader } from "@/components/vante/VanteHeader";
import { VanteHero } from "@/components/vante/VanteHero";
import { VanteAboutAndServices } from "@/components/vante/VanteAboutAndServices";
import { VanteProjects } from "@/components/vante/VanteProjects";
import { ContactModal } from "@/components/portfolio/ContactModal";
import { FadeIn } from "@/components/portfolio/FadeIn";

const Index = () => {
  const { language } = useLanguage();
  const isEn = language === "en";
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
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
    <div className="vante-root min-h-screen bg-[#0a0a0b] text-[#f4f1ea]">
      {/* Persistent Fixed Header */}
      <VanteHeader onOpenContact={openContact} />

      <main>
        {/* 3D Scroll-Driven Project Ribbon Hero */}
        <VanteHero onOpenContact={openContact} />

        {/* 01 About & 02 Services */}
        <VanteAboutAndServices onOpenContact={openContact} />

        {/* 03 Selected Projects (Sticky-Stacking Cards in Vante aesthetic) */}
        <VanteProjects onOpenContact={openContact} />

        {/* 04 Contact & Minimalist Footer */}
        <section
          id="contato"
          className="relative bg-[#0a0a0b] border-t border-[rgba(244,241,234,0.14)] px-[18px] md:px-[32px] pt-24 md:pt-36 pb-10"
        >
          <div className="max-w-[1380px] mx-auto">
            <FadeIn y={20}>
              <div className="flex items-center justify-between pb-6 mb-12 md:mb-16 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
                <span>04 / {isEn ? "CONTACT" : "CONTATO"}</span>
                <span>{isEn ? "AVAILABLE FOR NEW PROJECTS" : "DISPONÍVEL PARA NOVOS PROJETOS"}</span>
              </div>
            </FadeIn>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end pb-20 md:pb-28">
              <FadeIn y={24} className="lg:col-span-8">
                <h2
                  className="font-normal tracking-[-0.048em] leading-[0.98] text-[#f4f1ea]"
                  style={{ fontSize: "clamp(2.8rem, 7vw, 6.5rem)" }}
                >
                  {isEn ? "Let\u2019s build something sharp together." : "Vamos construir algo marcante juntos."}
                </h2>
              </FadeIn>

              <FadeIn delay={0.1} y={20} className="lg:col-span-4 flex flex-col items-start lg:items-end gap-5">
                <p className="text-sm leading-relaxed text-[#8d8b86] lg:text-right max-w-xs">
                  {isEn
                    ? "Send a message directly through the form and it goes straight to my Discord."
                    : "Envie uma mensagem pelo formulário e ela chega diretamente para mim."}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={openContact}
                    className="inline-flex items-center gap-2.5 h-[40px] px-6 rounded-full border border-[rgba(244,241,234,0.45)] bg-[#121215] text-[#f4f1ea] font-vante-mono text-[11.5px] font-medium uppercase tracking-[0.08em] transition-colors duration-200 hover:border-[#f4f1ea] hover:bg-[#1c1c21] cursor-pointer"
                  >
                    <span className="w-[6px] h-[6px] rounded-full bg-[#f4f1ea]" />
                    <span>{isEn ? "Let's Talk" : "Falar Comigo"}</span>
                  </button>

                  <a
                    href="https://www.instagram.com/douglz.code/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-[40px] px-5 rounded-full border border-[rgba(244,241,234,0.4)] font-vante-mono text-[11.5px] uppercase tracking-[0.08em] text-[#f4f1ea] transition-colors duration-200 hover:bg-[#f4f1ea] hover:text-[#0a0a0b]"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </FadeIn>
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

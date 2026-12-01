import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { FadeIn } from "@/components/portfolio/FadeIn";
import { FacetGlassStats } from "./FacetGlassStats";
import { VanteServicesRibbon } from "./VanteServicesRibbon";

interface VanteAboutAndServicesProps {
  onOpenContact: () => void;
}

export const VanteAboutAndServices = ({
  onOpenContact,
}: VanteAboutAndServicesProps) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  return (
    <>
      {/* 01 / ABOUT — Full-viewport balanced alignment + real 3D Facet smoked-glass stat cards */}
      <section
        id="sobre"
        className="relative bg-transparent min-h-screen min-h-[100svh] flex flex-col justify-between px-[18px] md:px-[32px] pt-[82px] md:pt-[94px] pb-10 md:pb-12"
      >
        <div className="w-full max-w-[1380px] mx-auto flex-1 flex flex-col justify-between gap-8">
          {/* Top bar aligned right under fixed header */}
          <FadeIn y={16}>
            <div className="flex items-center justify-between pb-4 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
              <span>01 / {isEn ? "ABOUT" : "SOBRE"}</span>
              <span>DOUGLAS — FRONT-END</span>
            </div>
          </FadeIn>

          {/* Vertically centered editorial statement + 4 3D smoked-glass stat cards grouped cleanly */}
          <div className="my-auto flex flex-col gap-10 lg:gap-12 py-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <FadeIn y={22} className="lg:col-span-7">
                <h2
                  className="font-normal tracking-[-0.04em] leading-[1.06] text-[#f4f1ea]"
                  style={{ fontSize: "clamp(1.95rem, 4vw, 3.7rem)" }}
                >
                  {isEn
                    ? "Turning ideas into quiet, fast, and conversion-ready digital products."
                    : "Transformando ideias em produtos digitais rápidos, precisos e prontos para converter."}
                </h2>
              </FadeIn>

              <FadeIn delay={0.08} y={22} className="lg:col-span-5 flex flex-col gap-5">
                <p className="text-[14.5px] md:text-[15.5px] leading-[1.65] text-[#8d8b86]">
                  {isEn
                    ? "Over three years crafting modern landing pages and React/TypeScript interfaces with clean architecture, refined motion, and measurable performance."
                    : "Mais de três anos desenhando e desenvolvendo landing pages e interfaces em React e TypeScript com arquitetura limpa, movimento fluido e performance real."}
                </p>

                <p className="text-[14.5px] md:text-[15.5px] leading-[1.65] text-[#8d8b86]">
                  {isEn
                    ? "From strategy and UI/UX direction to production-ready code and SEO, every detail is engineered to make your brand stand out and convert from the very first scroll."
                    : "Da estratégia e direção de UI/UX até o código final otimizado para SEO e velocidade, cada detalhe é pensado para destacar sua marca e converter desde o primeiro segundo."}
                </p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="inline-flex items-center gap-2 font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] pb-[5px] border-b border-[rgba(244,241,234,0.3)] hover:border-[#f4f1ea] transition-colors cursor-pointer"
                  >
                    <span>{isEn ? "Start a conversation" : "Iniciar conversa"}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </FadeIn>
            </div>

            {/* Real 3D Extruded Smoked-Glass Stat Cards */}
            <FacetGlassStats />
          </div>
        </div>
      </section>

      {/* 02 / SERVICES — 3D Facet Smoked-Glass Curved Ribbon */}
      <VanteServicesRibbon onOpenContact={onOpenContact} />
    </>
  );
};

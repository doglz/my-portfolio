import type { MouseEvent as ReactMouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { FadeIn } from "@/components/portfolio/FadeIn";
import { VanteServicesRibbon } from "./VanteServicesRibbon";

interface VanteAboutAndServicesProps {
  onOpenContact: () => void;
}

export const VanteAboutAndServices = ({
  onOpenContact,
}: VanteAboutAndServicesProps) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const stats = isEn
    ? [
        { num: "+03", label: "Years of experience" },
        { num: "REACT", label: "TypeScript & WebGL" },
        { num: "100%", label: "Responsive & fast" },
        { num: "UI/UX", label: "Design & conversion" },
      ]
    : [
        { num: "+03", label: "Anos de experiência" },
        { num: "REACT", label: "TypeScript & WebGL" },
        { num: "100%", label: "Responsivo e veloz" },
        { num: "UI/UX", label: "Design e conversão" },
      ];

  const handleTileMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <>
      {/* 01 / ABOUT — Compact & Facet Smoked-Glass (no top border line) */}
      <section
        id="sobre"
        className="relative bg-transparent px-[18px] md:px-[32px] py-16 md:py-24"
      >
        <div className="max-w-[1380px] mx-auto">
          <FadeIn y={18}>
            <div className="flex items-center justify-between pb-5 mb-10 md:mb-12 border-b border-[rgba(244,241,234,0.12)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
              <span>01 / {isEn ? "ABOUT" : "SOBRE"}</span>
              <span>DOUGLAS — FRONT-END</span>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <FadeIn y={22} className="lg:col-span-7">
              <h2
                className="font-normal tracking-[-0.04em] leading-[1.06] text-[#f4f1ea]"
                style={{ fontSize: "clamp(1.85rem, 3.8vw, 3.5rem)" }}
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

              <div>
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

          {/* 4 Facet Smoked-Glass Shard Stat Tiles */}
          <FadeIn delay={0.12} y={18}>
            <div className="mt-10 md:mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {stats.map((item, idx) => {
                const crackPaths = [
                  "M 0 38 L 62 72 L 100 54",
                  "M 28 0 L 54 62 L 100 78",
                  "M 0 68 L 48 44 L 84 100",
                  "M 72 0 L 42 52 L 0 74",
                ];
                return (
                  <div
                    key={item.num}
                    onMouseMove={handleTileMouseMove}
                    className="group relative rounded-2xl border border-[rgba(244,241,234,0.2)] p-5 sm:p-6 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(244,241,234,0.38)]"
                    style={{
                      background:
                        "linear-gradient(148deg, #1b1b23 0%, #111116 48%, #09090c 100%)",
                      boxShadow:
                        "inset 0 1.5px 0 rgba(244,241,234,0.3), inset 1px 0 0 rgba(244,241,234,0.12), inset 0 -1px 0 rgba(184,168,255,0.14), 0 20px 45px rgba(0,0,0,0.65)",
                    }}
                  >
                    {/* Top smoked-glass reflection sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-16"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(244,241,234,0.09) 0%, transparent 100%)",
                      }}
                    />

                    {/* Facet glass bevel fracture seam */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 w-full h-full opacity-35 group-hover:opacity-60 transition-opacity duration-300"
                    >
                      <path
                        d={crackPaths[idx % crackPaths.length]}
                        fill="none"
                        stroke="rgba(0,0,0,0.85)"
                        strokeWidth="2.4"
                      />
                      <path
                        d={crackPaths[idx % crackPaths.length]}
                        fill="none"
                        stroke="rgba(244,241,234,0.42)"
                        strokeWidth="0.7"
                      />
                    </svg>

                    {/* Lavender cursor halo */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background:
                          "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(134, 118, 200, 0.22), transparent 70%)",
                      }}
                    />

                    <div className="relative z-10 text-2xl sm:text-3xl md:text-4xl font-normal tracking-[-0.04em] text-[#f4f1ea]">
                      {item.num}
                    </div>
                    <div className="relative z-10 mt-2 font-vante-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.08em] text-[#8d8b86]">
                      {item.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 02 / SERVICES — 3D Facet Smoked-Glass Curved Ribbon */}
      <VanteServicesRibbon onOpenContact={onOpenContact} />
    </>
  );
};

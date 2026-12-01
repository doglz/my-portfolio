import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { FadeIn } from "@/components/portfolio/FadeIn";

interface VanteAboutAndServicesProps {
  onOpenContact: () => void;
}

export const VanteAboutAndServices = ({
  onOpenContact,
}: VanteAboutAndServicesProps) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const [activeService, setActiveService] = useState(0);
  const [direction, setDirection] = useState(1);

  const stats = isEn
    ? [
        { num: "+03", label: "Years of experience" },
        { num: "07D", label: "Landing page delivery" },
        { num: "100%", label: "Responsive & fast" },
        { num: "UI/UX", label: "Design & React code" },
      ]
    : [
        { num: "+03", label: "Anos de experiência" },
        { num: "07D", label: "Entrega de landing pages" },
        { num: "100%", label: "Responsivo e veloz" },
        { num: "UI/UX", label: "Design e código React" },
      ];

  const services = isEn
    ? [
        {
          id: "01",
          title: "High-Converting Landing Pages",
          tag: "CONVERSION",
          desc: "Strategic, fast-loading pages engineered to present your offer clearly, rank on Google, and turn visitors into qualified leads.",
          highlights: [
            "Delivered in up to 7 business days",
            "Custom copy structure & clear CTAs",
            "Mobile-first & Lighthouse optimized",
          ],
        },
        {
          id: "02",
          title: "Front-end Development",
          tag: "REACT / TS",
          desc: "Clean, componentized, and scalable interfaces built with React, TypeScript, Tailwind CSS, and fluid motion.",
          highlights: [
            "Modern React + TypeScript architecture",
            "Smooth micro-interactions & animations",
            "Maintainable, production-ready code",
          ],
        },
        {
          id: "03",
          title: "UI/UX Design & Prototyping",
          tag: "FIGMA",
          desc: "Minimalist, intentional layouts focused on visual hierarchy, readability, and effortless navigation across devices.",
          highlights: [
            "Brand-aligned visual direction",
            "Interactive Figma prototypes before code",
            "Clean typography & spacing systems",
          ],
        },
        {
          id: "04",
          title: "Technical SEO & Performance",
          tag: "LIGHTHOUSE",
          desc: "Semantic structure, metadata optimization, and Core Web Vitals tuning so your page loads almost instantaneously.",
          highlights: [
            "Google-ready semantic HTML & JSON-LD",
            "Fast asset loading & responsive images",
            "Open Graph & social share previews",
          ],
        },
        {
          id: "05",
          title: "Web Systems & Automations",
          tag: "INTEGRATIONS",
          desc: "Custom forms, Discord/WhatsApp lead routing, dashboards, and tailored web tools built around your workflow.",
          highlights: [
            "Direct Discord & WhatsApp lead capture",
            "Custom SaaS & client dashboards",
            "API & webhook integrations",
          ],
        },
      ]
    : [
        {
          id: "01",
          title: "Landing Pages de Alta Conversão",
          tag: "CONVERSÃO",
          desc: "Páginas rápidas e estratégicas pensadas para comunicar sua oferta com clareza, ranquear no Google e transformar visitantes em clientes.",
          highlights: [
            "Entrega em até 7 dias úteis",
            "Estrutura focada em conversão e CTAs claros",
            "100% responsiva e otimizada para celular",
          ],
        },
        {
          id: "02",
          title: "Desenvolvimento Front-end",
          tag: "REACT / TS",
          desc: "Interfaces limpas, escaláveis e performáticas construídas com React, TypeScript, Tailwind CSS e animações fluidas.",
          highlights: [
            "Arquitetura moderna em React e TypeScript",
            "Micro-interações e animações leves",
            "Código limpo e pronto para produção",
          ],
        },
        {
          id: "03",
          title: "UI/UX Design & Prototipagem",
          tag: "FIGMA",
          desc: "Layouts minimalistas e intencionais focados em hierarquia visual, leitura fluida e navegação impecável em qualquer tela.",
          highlights: [
            "Identidade visual alinhada à sua marca",
            "Protótipos no Figma antes do código",
            "Tipografia e espaçamento refinados",
          ],
        },
        {
          id: "04",
          title: "SEO Técnico & Performance",
          tag: "LIGHTHOUSE",
          desc: "Estrutura semântica, otimização de carregamento e boas práticas de busca para colocar seu negócio em destaque no Google.",
          highlights: [
            "HTML semântico, meta tags e JSON-LD",
            "Carregamento ultrarrápido de ativos",
            "Prévia otimizada para WhatsApp e redes",
          ],
        },
        {
          id: "05",
          title: "Sistemas Web & Integrações",
          tag: "AUTOMAÇÃO",
          desc: "Formulários inteligentes integrados ao Discord/WhatsApp, painéis sob medida e soluções web criadas para o seu fluxo.",
          highlights: [
            "Captação direta via Webhook e WhatsApp",
            "Painéis e sistemas SaaS personalizados",
            "Integrações com APIs e automações",
          ],
        },
      ];

  const goTo = (nextIndex: number) => {
    const wrapped = (nextIndex + services.length) % services.length;
    setDirection(nextIndex >= activeService ? 1 : -1);
    setActiveService(wrapped);
  };

  const current = services[activeService];
  const progressPercent = ((activeService + 1) / services.length) * 100;

  return (
    <>
      {/* 01 / ABOUT */}
      <section
        id="sobre"
        className="relative bg-[#0a0a0b] border-t border-[rgba(244,241,234,0.14)] px-[18px] md:px-[32px] py-24 md:py-36"
      >
        <div className="max-w-[1380px] mx-auto">
          <FadeIn y={20}>
            <div className="flex items-center justify-between pb-6 mb-12 md:mb-16 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
              <span>01 / {isEn ? "ABOUT" : "SOBRE"}</span>
              <span>DOUGLAS — FRONT-END</span>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <FadeIn y={24} className="lg:col-span-7">
              <h2
                className="font-normal tracking-[-0.04em] leading-[1.06] text-[#f4f1ea]"
                style={{ fontSize: "clamp(2rem, 4.2vw, 4rem)" }}
              >
                {isEn
                  ? "Turning ideas into quiet, fast, and conversion-ready digital products."
                  : "Transformando ideias em produtos digitais rápidos, precisos e prontos para converter."}
              </h2>
            </FadeIn>

            <FadeIn delay={0.1} y={24} className="lg:col-span-5 flex flex-col gap-6">
              <p className="text-[15px] md:text-[16px] leading-[1.65] text-[#8d8b86]">
                {isEn
                  ? "With over three years working in the React and TypeScript ecosystem, I design and build modern landing pages and web interfaces with clean architecture, refined typography, and measurable performance."
                  : "Com mais de três anos atuando no ecossistema React e TypeScript, desenho e desenvolvo landing pages e interfaces modernas com arquitetura limpa, tipografia refinada e performance real."}
              </p>
              <p className="text-[15px] md:text-[16px] leading-[1.65] text-[#8d8b86]">
                {isEn
                  ? "Every detail — from spacing and motion timing to SEO structure — is crafted so your brand communicates authority from the very first second."
                  : "Cada detalhe — do espaçamento e ritmo das animações até a estrutura de SEO — é pensado para que sua marca transmita autoridade logo no primeiro segundo."}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-2.5 h-[36px] px-5 rounded-full border border-[rgba(244,241,234,0.5)] font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] transition-colors duration-200 hover:bg-[#f4f1ea] hover:text-[#0a0a0b] cursor-pointer"
                >
                  <span>{isEn ? "Start a conversation" : "Iniciar conversa"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </FadeIn>
          </div>

          {/* Hairline Stats Strip */}
          <FadeIn delay={0.15} y={20}>
            <div className="mt-16 md:mt-24 grid grid-cols-2 md:grid-cols-4 border-t border-b border-[rgba(244,241,234,0.14)]">
              {stats.map((item, idx) => (
                <div
                  key={item.num}
                  className={`py-7 md:py-9 px-4 md:px-6 ${
                    idx % 2 === 1 ? "border-l border-[rgba(244,241,234,0.14)]" : ""
                  } ${
                    idx >= 2
                      ? "border-t md:border-t-0 md:border-l border-[rgba(244,241,234,0.14)]"
                      : ""
                  }`}
                >
                  <div className="text-3xl md:text-4xl font-normal tracking-[-0.04em] text-[#f4f1ea]">
                    {item.num}
                  </div>
                  <div className="mt-2 font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#8d8b86]">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 02 / SERVICES — Onboarding Carousel */}
      <section
        id="servicos"
        className="relative bg-[#0a0a0b] px-[18px] md:px-[32px] py-20 md:py-32"
      >
        <div className="max-w-[1380px] mx-auto">
          <FadeIn y={20}>
            <div className="flex items-center justify-between pb-6 mb-10 md:mb-14 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
              <span>02 / {isEn ? "SERVICES" : "SERVIÇOS"}</span>
              <span>
                {current.id} / 0{services.length}
              </span>
            </div>
          </FadeIn>

          <FadeIn y={24}>
            <div className="rounded-xl border border-[rgba(244,241,234,0.14)] bg-[#0d0d0f] overflow-hidden">
              {/* Top Onboarding Stepper & Progress Bar */}
              <div className="border-b border-[rgba(244,241,234,0.12)]">
                <div className="flex items-center justify-between gap-2 px-5 sm:px-8 py-4 overflow-x-auto">
                  <div className="flex items-center gap-2 sm:gap-3">
                    {services.map((s, idx) => {
                      const active = idx === activeService;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => goTo(idx)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-md font-vante-mono text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap border ${
                            active
                              ? "border-[#f4f1ea] bg-[#f4f1ea] text-[#0a0a0b] font-medium"
                              : "border-[rgba(244,241,234,0.14)] text-[#8d8b86] hover:border-[rgba(244,241,234,0.4)] hover:text-[#f4f1ea]"
                          }`}
                        >
                          <span>{s.id}</span>
                          <span className="hidden md:inline">{s.tag}</span>
                        </button>
                      );
                    })}
                  </div>

                  <span className="hidden sm:inline font-vante-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b86] shrink-0">
                    {isEn ? "STEP" : "ETAPA"} {current.id}
                  </span>
                </div>

                {/* Progress hairline */}
                <div className="h-[2px] w-full bg-[rgba(244,241,234,0.08)]">
                  <div
                    className="h-full bg-[#f4f1ea] transition-all duration-300 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Active Service Slide */}
              <div className="px-5 sm:px-8 md:px-12 py-10 sm:py-14 min-h-[340px] sm:min-h-[320px] flex items-center">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={current.id}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -24 }}
                    transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                    className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
                  >
                    <div className="lg:col-span-7 flex flex-col gap-4">
                      <div className="flex items-center gap-3 font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
                        <span>{current.id}</span>
                        <span className="w-4 h-px bg-[rgba(244,241,234,0.25)]" />
                        <span>{current.tag}</span>
                      </div>

                      <h3
                        className="font-normal tracking-[-0.038em] leading-[1.06] text-[#f4f1ea]"
                        style={{ fontSize: "clamp(1.75rem, 3.4vw, 3.1rem)" }}
                      >
                        {current.title}
                      </h3>

                      <p className="text-sm sm:text-[15.5px] leading-[1.68] text-[#8d8b86] max-w-xl">
                        {current.desc}
                      </p>
                    </div>

                    <div className="lg:col-span-5 lg:border-l lg:border-[rgba(244,241,234,0.12)] lg:pl-10 flex flex-col justify-between gap-6">
                      <div>
                        <span className="block font-vante-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8d8b86] mb-4">
                          {isEn ? "WHAT'S INCLUDED" : "O QUE ESTÁ INCLUSO"}
                        </span>
                        <ul className="space-y-3">
                          {current.highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-3 text-sm text-[#f4f1ea]/90"
                            >
                              <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#f4f1ea]/70" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={onOpenContact}
                        className="self-start font-vante-mono text-[11.5px] uppercase tracking-[0.08em] text-[#f4f1ea] pb-[5px] border-b border-[rgba(244,241,234,0.35)] hover:border-[#f4f1ea] transition-colors cursor-pointer"
                      >
                        {isEn ? "REQUEST THIS SERVICE \u00A0→" : "SOLICITAR ESSE SERVIÇO \u00A0→"}
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Carousel Controls */}
              <div className="border-t border-[rgba(244,241,234,0.12)] px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => goTo(activeService - 1)}
                  className="inline-flex items-center gap-2 font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#8d8b86] hover:text-[#f4f1ea] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isEn ? "Previous" : "Anterior"}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {services.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Serviço ${s.id}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activeService
                          ? "w-7 bg-[#f4f1ea]"
                          : "w-1.5 bg-[rgba(244,241,234,0.22)] hover:bg-[rgba(244,241,234,0.5)]"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => goTo(activeService + 1)}
                  className="inline-flex items-center gap-2 font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] hover:opacity-75 transition-opacity cursor-pointer"
                >
                  <span>{isEn ? "Next" : "Próximo"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </>
  );
};

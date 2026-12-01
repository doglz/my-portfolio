import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { FadeIn } from "@/components/portfolio/FadeIn";

import projectCardappi from "@/assets/project-cardappi.png";
import projectFichaVital from "@/assets/project-fichavital.png";
import projectEternizze from "@/assets/project-eternizze.png";
import projectNowas from "@/assets/project-nowas.png";
import projectBazeAcademy from "@/assets/project-baze-academy.png";
import projectRobuxStation from "@/assets/project-robux-station.png";

interface ProjectItem {
  number: string;
  name: string;
  category: string;
  year: string;
  description: string;
  tags: string[];
  image: string;
  liveUrl: string;
}

interface StickyVanteCardProps {
  project: ProjectItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  isEn: boolean;
  onOpenContact: () => void;
}

const StickyVanteCard = ({
  project,
  index,
  totalCards,
  progress,
  isEn,
  onOpenContact,
}: StickyVanteCardProps) => {
  const targetScale = 1 - (totalCards - 1 - index) * 0.025;
  const rangeStart = index / totalCards;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);

  return (
    <div className="min-h-[72vh] sm:min-h-[76vh] flex items-start justify-center sticky top-14 sm:top-20">
      <motion.article
        style={{
          scale,
          top: `${index * 16}px`,
          transformOrigin: "top center",
          willChange: "transform",
        }}
        className="relative w-full max-w-[1260px] rounded-2xl border border-[rgba(244,241,234,0.16)] bg-[#0e0e10] p-5 sm:p-7 md:p-8 shadow-2xl transform-gpu"
      >
        {/* Top Metadata Hairline Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[rgba(244,241,234,0.12)]">
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="font-vante-mono text-xs sm:text-sm tracking-[0.08em] text-[#f4f1ea]">
              {project.number}
              <span className="text-[#8d8b86]"> / 0{totalCards}</span>
            </span>
            <span className="hidden sm:inline-block w-px h-3.5 bg-[rgba(244,241,234,0.18)]" />
            <span className="font-vante-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b86]">
              {project.category}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-vante-mono text-[11px] text-[#8d8b86]">
              {project.year}
            </span>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-[32px] px-4 rounded-full border border-[rgba(244,241,234,0.45)] font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] transition-colors duration-200 hover:bg-[#f4f1ea] hover:text-[#0a0a0b]"
            >
              <span>{isEn ? "Live Project" : "Ver Projeto"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 pt-6 md:pt-7 items-stretch">
          {/* Left Info Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <h3
                className="font-normal tracking-[-0.035em] leading-[1.05] text-[#f4f1ea] mb-4"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.75rem)" }}
              >
                {project.name}
              </h3>

              <p className="text-sm sm:text-[15px] leading-[1.65] text-[#8d8b86]">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2 mt-6">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-vante-mono text-[10.5px] uppercase tracking-[0.08em] text-[#f4f1ea]/80 border border-[rgba(244,241,234,0.14)] rounded-full px-3 py-1"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-[rgba(244,241,234,0.1)] flex items-center justify-between gap-3">
              <span className="font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#8d8b86]">
                {isEn ? "Need something similar?" : "Quer um projeto assim?"}
              </span>
              <button
                type="button"
                onClick={onOpenContact}
                className="font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] border-b border-[rgba(244,241,234,0.35)] pb-0.5 hover:border-[#f4f1ea] transition-colors cursor-pointer"
              >
                {isEn ? "Request quote →" : "Pedir orçamento →"}
              </button>
            </div>
          </div>

          {/* Right Preview Column */}
          <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[rgba(244,241,234,0.12)] bg-[#141416] aspect-[16/10] lg:aspect-auto lg:min-h-[330px] xl:min-h-[370px]">
            <img
              src={project.image}
              alt={project.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.02] transform-gpu"
            />
          </div>
        </div>
      </motion.article>
    </div>
  );
};

interface VanteProjectsProps {
  onOpenContact: () => void;
}

export const VanteProjects = ({ onOpenContact }: VanteProjectsProps) => {
  const { t, language } = useLanguage();
  const isEn = language === "en";
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const projects: ProjectItem[] = [
    {
      number: "01",
      name: "Cardappi",
      category: isEn ? "SAAS • DIGITAL MENU & AI" : "SAAS • CARDÁPIO DIGITAL & IA",
      year: "2025",
      description: isEn
        ? "AI-powered digital menu platform for restaurants with QR Code ordering, loyalty club, and an automated AI assistant."
        : "Cardápio digital com Inteligência Artificial para restaurantes. Pedidos via QR Code, Clube de Fidelidade e assistente de IA integrada.",
      tags: ["SaaS", "IA", "QR Code"],
      image: projectCardappi,
      liveUrl: "https://cardappi.com.br",
    },
    {
      number: "02",
      name: "Ficha Vital",
      category: isEn ? "HEALTHTECH • EMERGENCY QR" : "HEALTHTECH • FICHA MÉDICA QR",
      year: "2025",
      description: isEn
        ? "Digital emergency medical card accessed via QR Code, allowing first responders to view allergies, blood type, medications, and contacts instantly."
        : "Ficha médica de emergência digital com QR Code para compartilhar alergias, tipo sanguíneo, medicamentos e contatos de emergência com rapidez.",
      tags: ["HealthTech", "QR Code", "Web App"],
      image: projectFichaVital,
      liveUrl: "https://fichavital.com.br",
    },
    {
      number: "03",
      name: "Eternizze",
      category: isEn ? "WEB APP • DIGITAL MEMORIES" : "WEB APP • PÁGINAS PERSONALIZADAS",
      year: "2025",
      description: isEn
        ? "Exclusive web platform for couples to celebrate their relationship, preserving moments, photos, and their story in a unique shareable page."
        : "Plataforma exclusiva para casais celebrarem seu relacionamento, eternizando momentos, fotos e a história do casal em uma página única.",
      tags: ["Web App", "Experiência", "React"],
      image: projectEternizze,
      liveUrl: "https://eternizze.me",
    },
    {
      number: "04",
      name: "Nowas",
      category: isEn ? "CUSTOM FURNITURE" : "MARCENARIA SOB MEDIDA",
      year: "2025",
      description: t.projectNowasDesc,
      tags: ["Landing Page", "São Paulo", "UI/UX"],
      image: projectNowas,
      liveUrl: "https://nowas-lp.vercel.app/",
    },
    {
      number: "05",
      name: "Baze Academy",
      category: isEn ? "JIU-JITSU ACADEMY" : "ACADEMIA DE JIU-JITSU",
      year: "2025",
      description: t.projectBazeAcademyDesc,
      tags: ["Jiu-jitsu", "SEO Local", "Conversão"],
      image: projectBazeAcademy,
      liveUrl: "https://bazeacademy.com.br/barrasj/",
    },
    {
      number: "06",
      name: "Robux Station",
      category: "E-COMMERCE & DISCORD",
      year: "2025",
      description: t.projectRobuxDesc,
      tags: ["E-commerce", "Discord", "Captação"],
      image: projectRobuxStation,
      liveUrl: "https://robuxstationdc.com/",
    },
  ];

  return (
    <section
      id="projetos"
      className="relative bg-[#0a0a0b] px-[18px] md:px-[32px] pt-20 md:pt-32 pb-24"
    >
      <div className="max-w-[1380px] mx-auto">
        <FadeIn y={20}>
          <div className="flex items-center justify-between pb-6 mb-10 md:mb-14 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
            <span>03 / {isEn ? "SELECTED WORK" : "PROJETOS SELECIONADOS"}</span>
            <span>{isEn ? "SCROLL TO EXPLORE" : "ROLE PARA EXPLORAR"}</span>
          </div>
        </FadeIn>

        <FadeIn y={24}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 md:mb-16">
            <h2
              className="font-normal tracking-[-0.045em] leading-none text-[#f4f1ea]"
              style={{ fontSize: "clamp(2.4rem, 5.2vw, 4.8rem)" }}
            >
              {isEn ? "Selected Projects" : "Projetos Recentes"}
            </h2>
            <p className="font-vante-mono text-[11.5px] uppercase tracking-[0.06em] text-[#8d8b86] max-w-xs">
              {isEn
                ? "Real client work built for speed, clarity, and conversion."
                : "Trabalhos reais desenvolvidos com foco em velocidade, clareza e conversão."}
            </p>
          </div>
        </FadeIn>

        <div ref={containerRef} className="relative space-y-8 sm:space-y-12">
          {projects.map((project, index) => (
            <StickyVanteCard
              key={project.number}
              project={project}
              index={index}
              totalCards={projects.length}
              progress={scrollYProgress}
              isEn={isEn}
              onOpenContact={onOpenContact}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

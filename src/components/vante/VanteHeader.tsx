import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

interface VanteHeaderProps {
  onOpenContact: () => void;
}

export const VanteHeader = ({ onOpenContact }: VanteHeaderProps) => {
  const { language, setLanguage } = useLanguage();
  const isEn = language === "en";

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const menuLinks = isEn
    ? [
        { label: "ABOUT", href: "#sobre", num: "01" },
        { label: "SERVICES", href: "#servicos", num: "02" },
        { label: "PROJECTS", href: "#projetos", num: "03" },
        { label: "CONTACT", href: "#contato", num: "04" },
      ]
    : [
        { label: "SOBRE", href: "#sobre", num: "01" },
        { label: "SERVIÇOS", href: "#servicos", num: "02" },
        { label: "PROJETOS", href: "#projetos", num: "03" },
        { label: "CONTATO", href: "#contato", num: "04" },
      ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "bg-[#0a0a0b]/75 backdrop-blur-md border-b border-[rgba(244,241,234,0.08)]"
          : "bg-transparent"
      }`}
    >
      <div className="relative flex items-center justify-between px-[18px] md:px-[32px] h-[64px] md:h-[74px]">
        {/* Brand Logo */}
        <a
          href="#"
          className="flex items-center gap-[9px] text-[17px] md:text-[19px] font-semibold tracking-[0.09em] text-[#f4f1ea]"
        >
          <svg
            viewBox="0 0 22 18"
            className="w-[20px] h-[16px] md:w-[22px] md:h-[18px] fill-[#f4f1ea]"
          >
            <path d="M11 0l11 18h-6.200L11 9.600 6.200 18H0z" />
          </svg>
          DOUGLAS
        </a>

        {/* Center CTA (desktop) */}
        <button
          type="button"
          onClick={onOpenContact}
          className="hidden md:block font-vante-mono absolute left-1/2 -translate-x-1/2 text-[11.5px] tracking-[0.06em] text-[#f4f1ea] pb-[5px] border-b border-[rgba(244,241,234,0.22)] hover:border-[#f4f1ea] transition-colors cursor-pointer"
        >
          {isEn ? "START A PROJECT \u00A0→" : "INICIAR PROJETO \u00A0→"}
        </button>

        {/* Right Nav Actions */}
        <nav className="flex items-center gap-3 md:gap-5">
          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex items-center gap-2 h-[32px] px-4 rounded-full border border-[rgba(244,241,234,0.38)] bg-[#111114]/90 font-vante-mono text-[11px] tracking-[0.06em] text-[#f4f1ea] transition-colors duration-200 hover:border-[#f4f1ea] hover:bg-[#1a1a1f] cursor-pointer"
          >
            <span className="w-[5px] h-[5px] rounded-full bg-[#f4f1ea]" />
            <span>{isEn ? "LET'S TALK" : "FALAR COMIGO"}</span>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="font-vante-mono text-[11px] md:text-[11.5px] tracking-[0.06em] text-[#f4f1ea] pb-[5px] border-b border-[rgba(244,241,234,0.22)] hover:border-[#f4f1ea] transition-colors cursor-pointer"
          >
            {menuOpen
              ? isEn
                ? "CLOSE \u00A0×"
                : "FECHAR \u00A0×"
              : "MENU \u00A0↓"}
          </button>
        </nav>
      </div>

      {/* Square Frosted-Glass Menu Panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute right-[18px] md:right-[32px] top-[68px] md:top-[78px] z-50 w-[268px] rounded-md border border-[rgba(244,241,234,0.2)] bg-[#0c0c0e]/[0.92] backdrop-blur-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
          >
            <div className="flex flex-col">
              {menuLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-center justify-between py-3 border-b border-[rgba(244,241,234,0.18)] font-vante-mono text-[11.5px] tracking-[0.08em] text-[#f4f1ea] transition-colors hover:border-[#f4f1ea]"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-[10.5px] text-[#f4f1ea]/55">
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span className="text-[#f4f1ea]/70 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#f4f1ea]">
                    →
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-3 pt-2 flex items-center justify-between">
              <span className="font-vante-mono text-[10.5px] uppercase tracking-[0.08em] text-[#f4f1ea]/65">
                {isEn ? "LANGUAGE" : "IDIOMA"}
              </span>
              <button
                type="button"
                onClick={() => setLanguage(isEn ? "pt" : "en")}
                className="font-vante-mono text-[11px] tracking-[0.06em] text-[#f4f1ea] pb-[3px] border-b border-[rgba(244,241,234,0.3)] hover:border-[#f4f1ea] transition-colors cursor-pointer"
              >
                {isEn ? "PT-BR \u00A0→" : "EN-US \u00A0→"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

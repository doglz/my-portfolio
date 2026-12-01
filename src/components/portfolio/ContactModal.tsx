import { useState, useEffect, type FormEvent, type MouseEvent as ReactMouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowUpRight, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FALLBACK_WEBHOOK_URL =
  "https://canary.discord.com/api/webhooks/1547407281899966534/3UgyhVGwE_8Ran34p677a8mLpeIdbUzG5AW28y5KHyPOHbIzeZ3lb2Le7GLsYEmzkJag";

export const ContactModal = ({ isOpen, onClose }: ContactModalProps) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const projectTypes = isEn
    ? ["Landing Page", "Institutional Site", "Web App", "UI/UX Design", "Other"]
    : ["Landing Page", "Site Institucional", "Sistema Web", "UI/UX Design", "Outro"];

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [projectType, setProjectType] = useState(projectTypes[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setProjectType(projectTypes[0]);
  }, [language]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const resetForm = () => {
    setName("");
    setContact("");
    setProjectType(projectTypes[0]);
    setMessage("");
    setStatus("idle");
    setErrorMessage("");
  };

  const handleClose = () => {
    onClose();
    if (status === "success") {
      setTimeout(resetForm, 250);
    }
  };

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) return;

    setStatus("sending");
    setErrorMessage("");

    const webhookUrl = import.meta.env.VITE_DISCORD_WEBHOOK_URL || FALLBACK_WEBHOOK_URL;

    const payload = {
      username: "Douglas • Novos projetos",
      embeds: [
        {
          author: {
            name: "DOUGLZ.DEV — NOVO BRIEFING",
          },
          color: 0xa3e635,
          fields: [
            {
              name: "🎯 SERVIÇO",
              value: projectType,
              inline: false,
            },
            {
              name: "👤 NOME",
              value: name.trim(),
              inline: false,
            },
            {
              name: "💬 CONTATO",
              value: contact.trim(),
              inline: false,
            },
            {
              name: "🌐 ORIGEM",
              value: `${isEn ? "EN" : "PT-BR"} · ${window.location.pathname || "/"}`,
              inline: false,
            },
            {
              name: "SOBRE O PROJETO",
              value: message.trim().slice(0, 1024),
              inline: false,
            },
          ],
          footer: {
            text: "douglz.dev • formulário de projeto",
          },
          timestamp: new Date().toISOString(),
        },
      ],
    };

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage(
        isEn
          ? "Could not send your message right now. Please try again in a moment."
          : "Não foi possível enviar sua mensagem agora. Tente novamente em instantes."
      );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
        >
          {/* Smoked Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#050507]/75 backdrop-blur-xl"
          />

          {/* Smoked-Glass Facet Modal */}
          <motion.div
            data-lenis-prevent
            onMouseMove={handleMouseMove}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.26, ease: [0.25, 0.1, 0.25, 1] }}
            className="vante-root group relative z-10 w-full max-w-lg rounded-2xl border border-[rgba(244,241,234,0.2)] bg-[#111116]/75 backdrop-blur-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto overflow-x-hidden"
            style={{
              boxShadow:
                "inset 0 1px 0 rgba(244,241,234,0.24), inset 1px 0 0 rgba(244,241,234,0.10), 0 30px 90px rgba(0,0,0,0.85)",
            }}
          >
            {/* Subtle top glass sheen + lavender cursor glow */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-70"
              style={{
                background:
                  "linear-gradient(180deg, rgba(244,241,234,0.07) 0%, transparent 100%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background:
                  "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(124, 110, 184, 0.14), transparent 70%)",
              }}
            />

            {/* Header */}
            <div className="relative z-10 flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[rgba(244,241,234,0.14)]">
              <div>
                <p className="font-vante-mono text-[11px] uppercase tracking-[0.14em] text-[#8d8b86] mb-1.5">
                  {isEn ? "DIRECT INQUIRY" : "CONTATO DIRETO"}
                </p>
                <h2
                  id="contact-modal-title"
                  className="text-2xl sm:text-3xl font-normal tracking-[-0.03em] text-[#f4f1ea]"
                >
                  {isEn ? "Start a project" : "Iniciar um projeto"}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label={isEn ? "Close modal" : "Fechar janela"}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[rgba(244,241,234,0.2)] bg-white/[0.04] text-[#8d8b86] transition-colors hover:border-[#f4f1ea] hover:text-[#f4f1ea] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {status === "success" ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 py-10 text-center flex flex-col items-center gap-4"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(244,241,234,0.24)] bg-white/[0.05] text-[#f4f1ea]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-medium tracking-[-0.02em] text-[#f4f1ea]">
                  {isEn ? "Message sent" : "Mensagem enviada"}
                </h3>
                <p className="text-sm text-[#8d8b86] max-w-xs leading-relaxed">
                  {isEn
                    ? "Thank you for reaching out. Your message arrived directly and I will reply shortly."
                    : "Obrigado pelo contato. Sua mensagem chegou diretamente e vou te responder em breve."}
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-3 h-9 px-6 rounded-md border border-[rgba(244,241,234,0.45)] bg-white/[0.06] font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] transition-colors hover:border-[#f4f1ea] hover:bg-white/[0.12] cursor-pointer"
                >
                  {isEn ? "Close" : "Fechar"}
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-vante-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b86] mb-1.5"
                  >
                    {isEn ? "Name *" : "Nome *"}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isEn ? "Your name or company" : "Seu nome ou empresa"}
                    className="w-full rounded-lg border border-[rgba(244,241,234,0.16)] bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-[#f4f1ea] placeholder:text-[#8d8b86]/60 outline-none transition-all focus:border-[rgba(244,241,234,0.5)] focus:bg-white/[0.07]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-info"
                    className="block font-vante-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b86] mb-1.5"
                  >
                    {isEn ? "WhatsApp, Email or Discord *" : "WhatsApp, E-mail ou Discord *"}
                  </label>
                  <input
                    id="contact-info"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={
                      isEn ? "Where should I reply?" : "Por onde posso te responder?"
                    }
                    className="w-full rounded-lg border border-[rgba(244,241,234,0.16)] bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-[#f4f1ea] placeholder:text-[#8d8b86]/60 outline-none transition-all focus:border-[rgba(244,241,234,0.5)] focus:bg-white/[0.07]"
                  />
                </div>

                <div>
                  <span className="block font-vante-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b86] mb-2">
                    {isEn ? "Project Type" : "Tipo de Projeto"}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {projectTypes.map((type) => {
                      const active = projectType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectType(type)}
                          className={`rounded-md px-3 py-1 font-vante-mono text-[11px] tracking-[0.04em] transition-all cursor-pointer border ${
                            active
                              ? "border-[rgba(244,241,234,0.75)] bg-white/[0.15] text-[#f4f1ea] font-medium"
                              : "border-[rgba(244,241,234,0.14)] bg-white/[0.03] text-[#8d8b86] hover:border-[rgba(244,241,234,0.38)] hover:text-[#f4f1ea]"
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-vante-mono text-[11px] uppercase tracking-[0.1em] text-[#8d8b86] mb-1.5"
                  >
                    {isEn ? "Message *" : "Mensagem *"}
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      isEn
                        ? "Tell me briefly about your project, goals, or timeline..."
                        : "Conte um pouco sobre o seu projeto, objetivo ou prazo..."
                    }
                    className="w-full resize-none rounded-lg border border-[rgba(244,241,234,0.16)] bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-[#f4f1ea] placeholder:text-[#8d8b86]/60 outline-none transition-all focus:border-[rgba(244,241,234,0.5)] focus:bg-white/[0.07]"
                  />
                </div>

                {status === "error" && (
                  <div className="flex items-center gap-2 rounded-lg border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-[rgba(244,241,234,0.45)] bg-white/[0.08] backdrop-blur-md text-[#f4f1ea] font-vante-mono font-medium uppercase tracking-[0.08em] py-3 px-6 text-xs transition-all duration-200 hover:border-[#f4f1ea] hover:bg-white/[0.15] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  style={{
                    boxShadow: "inset 0 1px 0 rgba(244,241,234,0.2)",
                  }}
                >
                  {status === "sending" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{isEn ? "Sending..." : "Enviando..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{isEn ? "Send Message" : "Enviar Mensagem"}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

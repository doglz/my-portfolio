export const VanteStudioBackdrop = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#060608]"
    >
      {/* 1. Zero-blur pure radial-gradient optical caustics (silky fast on mobile!) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 8% 10%, rgba(124, 110, 184, 0.13) 0%, transparent 70%), radial-gradient(55% 48% at 94% 52%, rgba(244, 241, 234, 0.06) 0%, transparent 70%), radial-gradient(65% 50% at 45% 96%, rgba(124, 110, 184, 0.10) 0%, transparent 72%)",
        }}
      />

      {/* 2. Subtle shattered-glass fracture seams */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-[0.14]"
      >
        <defs>
          <linearGradient id="glassSeamA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(244,241,234,0)" />
            <stop offset="48%" stopColor="rgba(244,241,234,0.55)" />
            <stop offset="100%" stopColor="rgba(184,168,255,0)" />
          </linearGradient>
          <linearGradient id="glassSeamB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(184,168,255,0)" />
            <stop offset="52%" stopColor="rgba(244,241,234,0.38)" />
            <stop offset="100%" stopColor="rgba(244,241,234,0)" />
          </linearGradient>
        </defs>
        <path
          d="M 240 0 L 560 540 L 420 900"
          fill="none"
          stroke="url(#glassSeamA)"
          strokeWidth="1"
        />
        <path
          d="M 1220 0 L 960 410 L 560 540"
          fill="none"
          stroke="url(#glassSeamB)"
          strokeWidth="1"
        />
        <path
          d="M 960 410 L 1280 900"
          fill="none"
          stroke="url(#glassSeamA)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
};

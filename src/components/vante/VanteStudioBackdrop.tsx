export const VanteStudioBackdrop = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#060608]"
    >
      {/* 1. Subtle dark smoked-glass caustics */}
      <div
        className="absolute -top-[16%] -left-[12%] h-[640px] w-[640px] rounded-full blur-[145px]"
        style={{
          background:
            "radial-gradient(circle, rgba(124, 110, 184, 0.11) 0%, rgba(124, 110, 184, 0.03) 48%, transparent 72%)",
        }}
      />
      <div
        className="absolute top-[38%] -right-[14%] h-[580px] w-[580px] rounded-full blur-[150px]"
        style={{
          background:
            "radial-gradient(circle, rgba(244, 241, 234, 0.06) 0%, rgba(184, 168, 255, 0.03) 48%, transparent 72%)",
        }}
      />
      <div
        className="absolute -bottom-[18%] left-[18%] h-[520px] w-[720px] rounded-full blur-[150px]"
        style={{
          background:
            "radial-gradient(circle, rgba(124, 110, 184, 0.09) 0%, rgba(244, 241, 234, 0.025) 50%, transparent 75%)",
        }}
      />

      {/* 2. Subtle shattered-glass fracture seams (no square grid) */}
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

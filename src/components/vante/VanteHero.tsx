import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useLanguage } from "@/contexts/LanguageContext";
import { FacetGlassIntro } from "./FacetGlassIntro";

import projectCardappi from "@/assets/project-cardappi.png";
import projectFichaVital from "@/assets/project-fichavital.png";
import projectEternizze from "@/assets/project-eternizze.png";
import projectNowas from "@/assets/project-nowas.png";
import projectBazeAcademy from "@/assets/project-baze-academy.png";
import projectRobuxStation from "@/assets/project-robux-station.png";
import projectShardServices from "@/assets/project-shard-services.png";

interface RibbonWorkItem {
  num: string;
  title: string;
  date: string;
  descPt: string;
  descEn: string;
  src: string;
  url: string;
}

const WORK: RibbonWorkItem[] = [
  {
    num: "01",
    title: "Cardappi",
    date: "2025",
    descPt: "Cardápio digital com IA, pedidos via QR Code e fidelidade para restaurantes.",
    descEn: "AI digital menu with QR Code ordering and loyalty club for restaurants.",
    src: projectCardappi,
    url: "https://cardappi.com.br",
  },
  {
    num: "02",
    title: "Baze Academy",
    date: "2025",
    descPt: "Academia de jiu-jitsu com foco em SEO local e agendamento de aula grátis.",
    descEn: "Jiu-jitsu academy built for local SEO and free trial class bookings.",
    src: projectBazeAcademy,
    url: "https://bazeacademy.com.br/barrasj/",
  },
  {
    num: "03",
    title: "Robux Station",
    date: "2025",
    descPt: "Loja de jogos com vitrine de produtos e captação integrada ao Discord.",
    descEn: "Gaming store with product showcase and direct Discord lead capture.",
    src: projectRobuxStation,
    url: "https://robuxstationdc.com/",
  },
  {
    num: "04",
    title: "Nowas",
    date: "2025",
    descPt: "Marcenaria de alto padrão em São Paulo com foco em projetos sob medida.",
    descEn: "High-end custom furniture studio in São Paulo focused on bespoke projects.",
    src: projectNowas,
    url: "https://nowas-lp.vercel.app/",
  },
  {
    num: "05",
    title: "Ficha Vital",
    date: "2025",
    descPt: "Ficha médica de emergência digital com acesso imediato via QR Code.",
    descEn: "Digital emergency medical card with instant QR Code access.",
    src: projectFichaVital,
    url: "https://fichavital.com.br",
  },
  {
    num: "06",
    title: "Eternizze",
    date: "2025",
    descPt: "Plataforma para casais eternizarem fotos e histórias em uma página única.",
    descEn: "Platform for couples to preserve memories and photos in one unique page.",
    src: projectEternizze,
    url: "https://eternizze.me",
  },
  {
    num: "07",
    title: "Shard Services",
    date: "2024",
    descPt: "Landing page escura de serviços digitais com foco em conversão rápida.",
    descEn: "Dark digital services landing page engineered for fast conversion.",
    src: projectShardServices,
    url: "#contato",
  },
];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

// Transparent curved canvas: floating top date/title + clean rounded screenshot + floating bottom caption (ZERO boxy border!)
function buildProjectCardCanvas(
  img: HTMLImageElement,
  item: RibbonWorkItem,
  isEn: boolean
): HTMLCanvasElement {
  const W = 1280;
  const H = 1020;
  const topBarH = 92;
  const botBarH = 148;
  const imgAreaH = H - topBarH - botBarH;
  const imgRadius = 28;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, W, H);

  // Floating Top Metadata (no box background!)
  ctx.font = '500 32px "IBM Plex Mono", monospace';
  ctx.textBaseline = "bottom";
  ctx.fillStyle = "rgba(244, 241, 234, 0.52)";
  ctx.fillText(`${item.num} —`, 8, topBarH - 22);

  ctx.font = '500 40px "Inter Tight", system-ui, sans-serif';
  ctx.fillStyle = "#f4f1ea";
  ctx.fillText(item.title, 130, topBarH - 20);

  ctx.font = '500 32px "IBM Plex Mono", monospace';
  ctx.fillStyle = "rgba(244, 241, 234, 0.68)";
  const dateW = ctx.measureText(item.date).width;
  ctx.fillText(item.date, W - 8 - dateW, topBarH - 22);

  // Rounded-corner clip for the project screenshot ONLY
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(imgRadius, topBarH);
  ctx.lineTo(W - imgRadius, topBarH);
  ctx.quadraticCurveTo(W, topBarH, W, topBarH + imgRadius);
  ctx.lineTo(W, topBarH + imgAreaH - imgRadius);
  ctx.quadraticCurveTo(W, topBarH + imgAreaH, W - imgRadius, topBarH + imgAreaH);
  ctx.lineTo(imgRadius, topBarH + imgAreaH);
  ctx.quadraticCurveTo(0, topBarH + imgAreaH, 0, topBarH + imgAreaH - imgRadius);
  ctx.lineTo(0, topBarH + imgRadius);
  ctx.quadraticCurveTo(0, topBarH, imgRadius, topBarH);
  ctx.closePath();
  ctx.clip();

  const srcRatio = img.width / img.height;
  const dstRatio = W / imgAreaH;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (srcRatio > dstRatio) {
    sw = img.height * dstRatio;
    sx = (img.width - sw) * 0.5;
  } else {
    sh = img.width / dstRatio;
    sy = 0;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, topBarH, W, imgAreaH);
  ctx.restore();

  // Ultra-subtle hairline around the rounded image only
  ctx.strokeStyle = "rgba(244, 241, 234, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(imgRadius, topBarH + 1);
  ctx.lineTo(W - imgRadius, topBarH + 1);
  ctx.quadraticCurveTo(W - 1, topBarH + 1, W - 1, topBarH + imgRadius);
  ctx.lineTo(W - 1, topBarH + imgAreaH - imgRadius);
  ctx.quadraticCurveTo(W - 1, topBarH + imgAreaH - 1, W - imgRadius, topBarH + imgAreaH - 1);
  ctx.lineTo(imgRadius, topBarH + imgAreaH - 1);
  ctx.quadraticCurveTo(1, topBarH + imgAreaH - 1, 1, topBarH + imgAreaH - imgRadius);
  ctx.lineTo(1, topBarH + imgRadius);
  ctx.quadraticCurveTo(1, topBarH + 1, imgRadius, topBarH + 1);
  ctx.closePath();
  ctx.stroke();

  // Floating Bottom Description (no box background!)
  const desc = isEn ? item.descEn : item.descPt;
  ctx.font = '400 35px "Inter Tight", system-ui, sans-serif';
  ctx.fillStyle = "rgba(244, 241, 234, 0.86)";
  ctx.textBaseline = "top";

  const maxDescW = W - 16;
  const words = desc.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxDescW) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const shownLines = lines.slice(0, 2);
  const lineHeight = 46;
  const startY = topBarH + imgAreaH + 26;
  shownLines.forEach((l, idx) => {
    ctx.fillText(l, 8, startY + idx * lineHeight);
  });

  return canvas;
}

export const VanteHero = ({ onOpenContact }: { onOpenContact: () => void }) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const scrollProgressRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!canvas || !track || !stage) return;

    const isMobileInit = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobileInit,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
      } catch {
        setWebglFallback(true);
        return;
      }
    }
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    const scene = new THREE.Scene();
    const FOV = 35;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    // Ribbon path
    let path: THREE.CatmullRomCurve3;
    let PATH_L = 1;
    const SAMPLES = 1200;
    const pathP: THREE.Vector3[] = [];
    const pathT: THREE.Vector3[] = [];
    const PH0 = -1.5;
    const PH1 = Math.PI * 2 + 1.35;

    function buildPath() {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 160; i++) {
        const t = i / 160;
        const ph = mix(PH0, PH1, t);
        const cs = Math.cos(ph);
        const u = 2 * t - 1;
        // Balanced curve: close & dramatic in the middle while fitting cleanly inside screen
        const depth = cs > 0 ? 6.6 + 16.8 * cs ** 0.9 : 6.6 + 2.2 * cs;
        const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
        pts.push(
          new THREE.Vector3(
            edge * Math.sin(ph) * depth * 0.561,
            0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.60,
            -depth
          )
        );
      }
      path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
      path.arcLengthDivisions = 1500;
      PATH_L = path.getLength();
      pathP.length = 0;
      pathT.length = 0;
      for (let i = 0; i <= SAMPLES; i++) {
        const u = i / SAMPLES;
        pathP.push(path.getPointAt(u));
        pathT.push(path.getTangentAt(u));
      }
    }

    const at = (s: number, opVec: THREE.Vector3, otVec: THREE.Vector3) => {
      const f = clamp(s / PATH_L) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      opVec.lerpVectors(pathP[i], pathP[i + 1], k);
      otVec.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    // Card dimensions matching the framed canvas (lighter segments on mobile)
    const CARD_W = 2.15;
    const CARD_H = 1.68;
    const GAP = 0.08;
    const STEP = CARD_W + GAP;
    const NX = isMobileInit ? 14 : 24;
    const NY = isMobileInit ? 2 : 3;

    const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
    const fs = `uniform sampler2D map;uniform float ready;varying vec2 vUv;
void main(){
  if(ready < .5) discard;
  vec2 uv = vUv;
  if(!gl_FrontFacing) uv.x = 1. - uv.x;
  vec4 tex = texture2D(map, uv);
  if(tex.a < .02) discard;
  gl_FragColor = tex;
}`;

    interface CardObj {
      i: number;
      title: string;
      url: string;
      tex: THREE.Texture;
      geo: THREE.PlaneGeometry;
      mat: THREE.ShaderMaterial;
      mesh: THREE.Mesh;
    }

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    let disposed = false;

    const cards: CardObj[] = WORK.map((item, i) => {
      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const placeholderTex = new THREE.DataTexture(new Uint8Array([19, 19, 23, 255]), 1, 1);
      placeholderTex.needsUpdate = true;

      const mat = new THREE.ShaderMaterial({
        vertexShader: vs,
        fragmentShader: fs,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: placeholderTex },
          aspect: { value: CARD_W / CARD_H },
          ready: { value: 0 },
          radius: { value: 0.022 },
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const cardObj: CardObj = {
        i,
        title: item.title,
        url: item.url,
        tex: placeholderTex,
        geo,
        mat,
        mesh,
      };

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (disposed) return;
        const framedCanvas = buildProjectCardCanvas(img, item, isEn);
        const loadedTex = new THREE.CanvasTexture(framedCanvas);
        loadedTex.colorSpace = THREE.NoColorSpace;
        loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        loadedTex.anisotropy = maxAnisotropy;
        loadedTex.needsUpdate = true;

        placeholderTex.dispose();
        cardObj.tex = loadedTex;
        mat.uniforms.map.value = loadedTex;
        mat.uniforms.ready.value = 1;
      };
      img.src = item.src;

      return cardObj;
    });

    function resize() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, W < 768 ? 1.25 : 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      // Fits cleanly inside viewport on both desktop and mobile without shrinking too much or clipping
      const computedFov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.fov = Math.min(58, computedFov);
      camera.updateProjectionMatrix();
    }

    window.addEventListener("resize", resize);
    resize();
    buildPath();

    let target = 0;
    let p = 0;
    let isHeroVisible = true;

    const readScroll = () => {
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      target = clamp(window.scrollY / maxScroll);
      isHeroVisible = window.scrollY <= track.offsetHeight + 120;
    };
    window.addEventListener("scroll", readScroll, { passive: true });
    readScroll();

    const op = new THREE.Vector3();
    const ot = new THREE.Vector3();
    const up = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const vp = new THREE.Vector3();

    function poseRibbon(c: CardObj, head: number) {
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const centre = head - c.i * STEP;
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;
          const lv = 0.5 - iy / NY;
          at(centre + lu * CARD_W, op, ot);
          up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
          vp.copy(op).addScaledVector(up, lv * CARD_H);
          pos.setXYZ(k, vp.x, vp.y, vp.z);
        }
      }
      pos.needsUpdate = true;
    }

    // Fast entry right after glass shatter -> slow, unhurried showcase across center -> brisk exit directly into #sobre!
    const RIB_A = 0.09;
    const RIB_B = 1.0;

    function renderFrame() {
      const pp = p;
      scrollProgressRef.current = pp;

      const headlineIn = ease(span(pp, 0.06, 0.14));
      const headlineOut = 1 - ease(span(pp, 0.86, 0.98));
      const headlineAlpha = headlineIn * headlineOut;
      const rise = 1 - out(span(pp, 0.05, 0.15));
      const run = mix(-44, 64, span(pp, 0.05, 0.98));

      if (l1Ref.current) {
        l1Ref.current.style.opacity = String(headlineAlpha);
        l1Ref.current.style.transform = `translate3d(${run}vw,${rise * 22}vh,0)`;
      }
      if (l2Ref.current) {
        l2Ref.current.style.opacity = String(headlineAlpha);
        l2Ref.current.style.transform = `translate3d(${-run}vw,${rise * 22}vh,0)`;
      }

      if (pp < 0.07) {
        for (const c of cards) {
          c.mesh.visible = false;
        }
        renderer.clear();
        return;
      }

      // Non-linear pacing: fast through far edges, slow & readable across the center showcase!
      const rawPr = span(pp, RIB_A, RIB_B);
      const pr = rawPr - Math.sin(rawPr * Math.PI * 2) * 0.055;
      const startHead = PATH_L * 0.18;
      const endHead = PATH_L * 0.82 + (cards.length - 1) * STEP;
      const head = mix(startHead, endHead, pr);

      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W * 0.4;
        c.mesh.visible = s > CARD_W * 0.5 && s < end;
        if (c.mesh.visible) poseRibbon(c, head);
      }

      renderer.render(scene, camera);
    }

    let rafId = 0;
    let lastTime = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (isHeroVisible) {
        const alpha = 1 - Math.exp(-dt * 12);
        p += (target - p) * alpha;
        if (Math.abs(target - p) < 0.00005) p = target;
        renderFrame();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", readScroll);
      for (const c of cards) {
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      }
      renderer.dispose();
    };
  }, [isEn]);

  const scrollToRibbon = () => {
    if (webglFallback) {
      document.getElementById("projetos-fallback")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.scrollTo({ top: window.innerHeight * 0.85, behavior: "smooth" });
  };

  if (webglFallback) {
    return (
      <div className="relative">
        <FacetGlassIntro
          scrollProgressRef={scrollProgressRef}
          onOpenContact={onOpenContact}
          onScrollToProjects={scrollToRibbon}
        />
        <section
          id="projetos-fallback"
          className="relative z-10 w-full max-w-[1380px] mx-auto px-[18px] md:px-[32px] py-16 md:py-24"
        >
          <div className="flex items-center justify-between pb-4 mb-10 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
            <span>{isEn ? "SELECTED WORK" : "MEUS PROJETOS"}</span>
            <span>01 — 07</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WORK.map((item) => (
              <a
                key={item.num}
                href={item.url}
                target={item.url.startsWith("http") ? "_blank" : undefined}
                rel={item.url.startsWith("http") ? "noopener noreferrer" : undefined}
                onClick={
                  item.url === "#contato"
                    ? (e) => {
                        e.preventDefault();
                        onOpenContact();
                      }
                    : undefined
                }
                className="group rounded-2xl border border-[rgba(244,241,234,0.14)] bg-[#141418]/80 backdrop-blur-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(244,241,234,0.3)] flex flex-col"
              >
                <div className="flex items-center justify-between px-4 py-3 font-vante-mono text-[11px] text-[#8d8b86]">
                  <span>
                    {item.num} — <strong className="text-[#f4f1ea] font-medium">{item.title}</strong>
                  </span>
                  <span>{item.date}</span>
                </div>
                <div className="px-3">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="w-full aspect-[16/10] object-cover object-top rounded-xl"
                  />
                </div>
                <p className="px-4 py-3.5 text-[13px] text-[#8d8b86] leading-relaxed">
                  {isEn ? item.descEn : item.descPt}
                </p>
              </a>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div id="track" ref={trackRef} className="relative h-[440vh]">
      <section
        ref={stageRef}
        className="sticky top-0 h-screen h-[100svh] overflow-hidden bg-transparent select-none"
      >
        {/* Facet Smoked-Glass Shards Intro — shatters on scroll */}
        <FacetGlassIntro
          scrollProgressRef={scrollProgressRef}
          onOpenContact={onOpenContact}
          onScrollToProjects={scrollToRibbon}
        />

        {/* Two-part opposite-sliding headline */}
        <div aria-hidden="true">
          <div
            ref={l1Ref}
            className="pointer-events-none absolute left-0 right-0 font-normal leading-none tracking-[-0.055em] whitespace-nowrap text-center will-change-transform text-[#f4f1ea] opacity-0"
            style={{
              fontSize: "clamp(40px, 6.7vw, 130px)",
              top: "calc(50% - 0.98em)",
            }}
          >
            <span className="inline-block mr-[15vw]">
              {isEn ? "MY" : "MEUS"}
            </span>
          </div>
          <div
            ref={l2Ref}
            className="pointer-events-none absolute left-0 right-0 font-normal leading-none tracking-[-0.055em] whitespace-nowrap text-center will-change-transform text-[#f4f1ea] opacity-0"
            style={{
              fontSize: "clamp(40px, 6.7vw, 130px)",
              top: "calc(50% + 0.03em)",
            }}
          >
            <span className="inline-block ml-[15vw]">
              {isEn ? "PROJECTS" : "PROJETOS"}
            </span>
          </div>
        </div>

        {/* 3D Project Ribbon WebGL Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block pointer-events-none z-10"
        />
      </section>
    </div>
  );
};

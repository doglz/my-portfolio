import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useLanguage } from "@/contexts/LanguageContext";

interface VanteServicesRibbonProps {
  onOpenContact: () => void;
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

type Pt = [number, number];

function insetPolygon(pts: Pt[], dist: number): Pt[] {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    area += x1 * y2 - x2 * y1;
  }
  const sign = area >= 0 ? 1 : -1;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const e1x = curr[0] - prev[0];
    const e1y = curr[1] - prev[1];
    const l1 = Math.hypot(e1x, e1y) || 1;
    const n1x = (-e1y / l1) * sign;
    const n1y = (e1x / l1) * sign;
    const e2x = next[0] - curr[0];
    const e2y = next[1] - curr[1];
    const l2 = Math.hypot(e2x, e2y) || 1;
    const n2x = (-e2y / l2) * sign;
    const n2y = (e2x / l2) * sign;
    let bx = n1x + n2x;
    let by = n1y + n2y;
    const bl = Math.hypot(bx, by) || 1;
    bx /= bl;
    by /= bl;
    const dot = Math.max(0.35, bx * n1x + by * n1y);
    const miter = dist / dot;
    out.push([curr[0] + bx * miter, curr[1] + by * miter]);
  }
  return out;
}

function roundedShape(pts: Pt[], radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const l1 = Math.hypot(v1x, v1y) || 1;
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const l2 = Math.hypot(v2x, v2y) || 1;
    const r = Math.min(radius, l1 * 0.35, l2 * 0.35);
    const p1x = curr[0] + (v1x / l1) * r;
    const p1y = curr[1] + (v1y / l1) * r;
    const p2x = curr[0] + (v2x / l2) * r;
    const p2y = curr[1] + (v2y / l2) * r;
    if (i === 0) shape.moveTo(p1x, p1y);
    else shape.lineTo(p1x, p1y);
    shape.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  shape.closePath();
  return shape;
}

interface ServiceData {
  id: string;
  title: string;
  tag: string;
  desc: string;
  highlight: string;
  cta: string;
}

function drawServiceCardCanvas(service: ServiceData, total: number): HTMLCanvasElement {
  const W = 960;
  const H = 600;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, W, H);

  // Subtle architectural grid printed into the smoked glass
  ctx.strokeStyle = "rgba(244, 241, 234, 0.045)";
  ctx.lineWidth = 1;
  for (let x = 60; x < W; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 60; y < H; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  const padX = 76;
  const padY = 64;

  // Top metadata row
  ctx.font = '500 19px "IBM Plex Mono", monospace';
  ctx.fillStyle = "rgba(244, 241, 234, 0.5)";
  ctx.textBaseline = "top";
  ctx.fillText(`${service.id}  /  0${total}`, padX, padY);

  const tagW = ctx.measureText(service.tag).width;
  ctx.fillStyle = "rgba(244, 241, 234, 0.72)";
  ctx.fillText(service.tag, W - padX - tagW, padY);

  // Hairline under header
  ctx.strokeStyle = "rgba(244, 241, 234, 0.14)";
  ctx.beginPath();
  ctx.moveTo(padX, padY + 40);
  ctx.lineTo(W - padX, padY + 40);
  ctx.stroke();

  // Title (word-wrapped cleanly across max 2 lines)
  ctx.font = '500 54px "Inter Tight", system-ui, sans-serif';
  const words = service.title.split(" ");
  const titleLines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > W - padX * 2) {
      if (line) titleLines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) titleLines.push(line);

  const titleTop = padY + 74;
  const grad = ctx.createLinearGradient(0, titleTop, 0, titleTop + 130);
  grad.addColorStop(0, "#f4f1ea");
  grad.addColorStop(1, "#b4b2ad");
  ctx.fillStyle = grad;
  titleLines.forEach((l, i) => {
    ctx.fillText(l, padX, titleTop + i * 62);
  });

  // Description (word-wrapped)
  ctx.font = '400 25px "Inter Tight", system-ui, sans-serif';
  ctx.fillStyle = "rgba(244, 241, 234, 0.65)";
  const descWords = service.desc.split(" ");
  const descLines: string[] = [];
  let dLine = "";
  for (const w of descWords) {
    const test = dLine ? `${dLine} ${w}` : w;
    if (ctx.measureText(test).width > W - padX * 2) {
      if (dLine) descLines.push(dLine);
      dLine = w;
    } else {
      dLine = test;
    }
  }
  if (dLine) descLines.push(dLine);

  const descTop = titleTop + titleLines.length * 62 + 24;
  descLines.slice(0, 3).forEach((l, i) => {
    ctx.fillText(l, padX, descTop + i * 36);
  });

  // Bottom bar
  ctx.strokeStyle = "rgba(244, 241, 234, 0.14)";
  ctx.beginPath();
  ctx.moveTo(padX, H - padY - 52);
  ctx.lineTo(W - padX, H - padY - 52);
  ctx.stroke();

  ctx.font = '400 20px "IBM Plex Mono", monospace';
  ctx.fillStyle = "rgba(244, 241, 234, 0.55)";
  ctx.textBaseline = "bottom";
  ctx.fillText(service.highlight, padX, H - padY);

  const ctaW = ctx.measureText(service.cta).width;
  ctx.fillStyle = "#f4f1ea";
  ctx.fillText(service.cta, W - padX - ctaW, H - padY);

  return canvas;
}

export const VanteServicesRibbon = ({ onOpenContact }: VanteServicesRibbonProps) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const onOpenContactRef = useRef(onOpenContact);
  onOpenContactRef.current = onOpenContact;
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;

    const services: ServiceData[] = isEn
      ? [
          {
            id: "01",
            title: "High-Converting Landing Pages",
            tag: "CONVERSION",
            desc: "Strategic, fast-loading pages engineered to present your offer clearly, rank on Google, and turn visitors into clients.",
            highlight: "• MOBILE-FIRST & SEO READY",
            cta: "START PROJECT →",
          },
          {
            id: "02",
            title: "Front-end Development",
            tag: "REACT / TS",
            desc: "Clean, componentized, and scalable web interfaces built with React, TypeScript, Tailwind CSS, and fluid 3D motion.",
            highlight: "• REACT + TYPESCRIPT + WEBGL",
            cta: "START PROJECT →",
          },
          {
            id: "03",
            title: "UI/UX Design & Prototyping",
            tag: "FIGMA",
            desc: "Minimalist, intentional layouts focused on visual hierarchy, typography, and effortless navigation across devices.",
            highlight: "• FIGMA PROTOTYPE BEFORE CODE",
            cta: "START PROJECT →",
          },
          {
            id: "04",
            title: "Technical SEO & Performance",
            tag: "LIGHTHOUSE",
            desc: "Semantic structure, metadata optimization, and Core Web Vitals tuning so your site loads almost instantaneously.",
            highlight: "• CORE WEB VITALS OPTIMIZED",
            cta: "START PROJECT →",
          },
          {
            id: "05",
            title: "Web Systems & Automations",
            tag: "INTEGRATIONS",
            desc: "Custom lead forms, Discord and WhatsApp integrations, dashboards, and tailored web tools for your business.",
            highlight: "• WEBHOOKS & CUSTOM WORKFLOWS",
            cta: "START PROJECT →",
          },
        ]
      : [
          {
            id: "01",
            title: "Landing Pages de Alta Conversão",
            tag: "CONVERSÃO",
            desc: "Páginas rápidas e estratégicas pensadas para comunicar sua oferta com clareza, ranquear no Google e gerar clientes.",
            highlight: "• FOCO EM CONVERSÃO & MOBILE",
            cta: "SOLICITAR →",
          },
          {
            id: "02",
            title: "Desenvolvimento Front-end",
            tag: "REACT / TS",
            desc: "Interfaces limpas, escaláveis e performáticas construídas com React, TypeScript, Tailwind CSS e animações fluidas.",
            highlight: "• REACT + TYPESCRIPT + WEBGL",
            cta: "SOLICITAR →",
          },
          {
            id: "03",
            title: "UI/UX Design & Prototipagem",
            tag: "FIGMA",
            desc: "Layouts minimalistas e intencionais focados em hierarquia visual, leitura fluida e navegação impecável em qualquer tela.",
            highlight: "• PROTÓTIPO NO FIGMA",
            cta: "SOLICITAR →",
          },
          {
            id: "04",
            title: "SEO Técnico & Performance",
            tag: "LIGHTHOUSE",
            desc: "Estrutura semântica, carregamento instantâneo e boas práticas de busca para colocar seu negócio em destaque no Google.",
            highlight: "• VELOCIDADE & GOOGLE SEO",
            cta: "SOLICITAR →",
          },
          {
            id: "05",
            title: "Sistemas Web & Integrações",
            tag: "AUTOMAÇÃO",
            desc: "Formulários integrados ao Discord e WhatsApp, painéis sob medida e soluções web criadas para o seu fluxo.",
            highlight: "• WEBHOOKS & SISTEMAS WEB",
            cta: "SOLICITAR →",
          },
        ];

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

    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    // Exact same smoked-glass studio environment as FacetGlassIntro!
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.42;
    if (scene.environmentRotation) {
      scene.environmentRotation.x = -0.10;
    }

    const keyLight = new THREE.DirectionalLight(0xeef3ff, 0.95);
    keyLight.position.set(-6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8a8ff, 0.45);
    rimLight.position.set(6, -5, 5);
    scene.add(rimLight);

    // Shared thick smoked-glass material (lighter shader on mobile for 60fps!)
    const sharedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1a20,
      roughness: 0.34,
      metalness: 0.05,
      clearcoat: isMobileInit ? 0.55 : 0.72,
      clearcoatRoughness: 0.14,
      specularIntensity: 0.72,
      iridescence: isMobileInit ? 0 : 0.55,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [250, 650],
      envMapIntensity: 1.05,
    });

    // Finer shard gap so letters stay crisp and never break awkwardly
    const CARD_W = 4.6;
    const CARD_H = 2.88;
    const GAP = 0.022;
    const RADIUS = 0.07;
    const DEPTH = 0.09;
    const BEVEL = 0.020;

    const mapPt = (nx: number, ny: number): Pt => [
      (nx - 0.5) * CARD_W,
      (0.5 - ny) * CARD_H,
    ];
    const TL = mapPt(0, 0);
    const TR = mapPt(1, 0);
    const BR = mapPt(1, 1);
    const BL = mapPt(0, 1);
    const tAB = mapPt(0.22, 0);
    const tBC = mapPt(0.515, 0);
    const tCE = mapPt(0.84, 0);
    const bAD = mapPt(0.34, 1);
    const bDE = mapPt(0.865, 1);
    const J0 = mapPt(0.385, 0.72);
    const J1 = mapPt(0.48, 0.62);
    const J2 = mapPt(0.716, 0.49);

    const cellPolys: Pt[][] = [
      [TL, tAB, J0, bAD, BL],
      [tAB, tBC, J1, J0],
      [tBC, tCE, J2, J1],
      [J0, J1, J2, bDE, bAD],
      [tCE, TR, BR, bDE, J2],
    ];

    interface ShardTemplate {
      cx: number;
      cy: number;
      extrudeGeo: THREE.ExtrudeGeometry;
      faceGeo: THREE.ShapeGeometry;
      flyDir: THREE.Vector3;
      rotAxis: THREE.Vector3;
      rotAmount: number;
    }

    const templates: ShardTemplate[] = cellPolys.map((poly, idx) => {
      let cx = 0;
      let cy = 0;
      for (const [x, y] of poly) {
        cx += x;
        cy += y;
      }
      cx /= poly.length;
      cy /= poly.length;

      const inset = insetPolygon(poly, GAP * 0.5);
      const localPts: Pt[] = inset.map(([x, y]) => [x - cx, y - cy]);
      const shape = roundedShape(localPts, RADIUS);

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: DEPTH,
        bevelEnabled: true,
        bevelThickness: BEVEL,
        bevelSize: BEVEL,
        bevelSegments: 2,
        curveSegments: 6,
      });
      extrudeGeo.translate(0, 0, -DEPTH * 0.5);

      const faceGeo = new THREE.ShapeGeometry(shape, 6);
      const posAttr = faceGeo.attributes.position as THREE.BufferAttribute;
      const uvArr = new Float32Array(posAttr.count * 2);
      for (let k = 0; k < posAttr.count; k++) {
        const lx = posAttr.getX(k);
        const ly = posAttr.getY(k);
        uvArr[k * 2] = (lx + cx) / CARD_W + 0.5;
        uvArr[k * 2 + 1] = (ly + cy) / CARD_H + 0.5;
      }
      faceGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

      const flyDir = new THREE.Vector3(
        (cx / (CARD_W * 0.5)) * 2.1 + (idx % 2 === 0 ? -0.45 : 0.45),
        (cy / (CARD_H * 0.5)) * 1.4 - 0.8,
        1.1 + (idx % 3) * 0.45
      );
      const rotAxis = new THREE.Vector3(
        (idx % 3) - 1 + 0.35,
        ((idx + 1) % 3) - 1 - 0.25,
        0.5 * (idx % 2 === 0 ? 1 : -1)
      ).normalize();

      return {
        cx,
        cy,
        extrudeGeo,
        faceGeo,
        flyDir,
        rotAxis,
        rotAmount: 1.5 + idx * 0.25,
      };
    });

    interface ServiceGlassCard {
      root: THREE.Group;
      shardGroups: THREE.Group[];
      tex: THREE.CanvasTexture;
      faceMat: THREE.MeshBasicMaterial;
    }

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const serviceCards: ServiceGlassCard[] = services.map((service) => {
      const cardCanvas = drawServiceCardCanvas(service, services.length);
      const tex = new THREE.CanvasTexture(cardCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      tex.needsUpdate = true;

      const faceMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      });

      const root = new THREE.Group();
      const shardGroups: THREE.Group[] = [];

      for (const tpl of templates) {
        const g = new THREE.Group();
        g.position.set(tpl.cx, tpl.cy, 0);

        const glassMesh = new THREE.Mesh(tpl.extrudeGeo, sharedGlassMat);
        const faceMesh = new THREE.Mesh(tpl.faceGeo, faceMat);
        faceMesh.position.z = DEPTH * 0.5 + BEVEL + 0.005;

        g.add(glassMesh);
        g.add(faceMesh);
        root.add(g);
        shardGroups.push(g);
      }

      root.visible = false;
      scene.add(root);
      return { root, shardGroups, tex, faceMat };
    });

    let fitScale = 1;
    let visibleWAtCenter = 8;

    function resize() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 768 ? 1.25 : 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = asp < 1.0 ? 44 : 35;
      camera.updateProjectionMatrix();

      // Guarantee the 3D card ALWAYS fits inside 88% of viewport width (zero side clipping on mobile!)
      const distAtCenter = camera.position.z - 1.2;
      const visH = 2 * distAtCenter * Math.tan((camera.fov * Math.PI) / 360);
      visibleWAtCenter = visH * asp;
      fitScale = Math.min(1, (visibleWAtCenter * 0.88) / CARD_W);
    }
    window.addEventListener("resize", resize);
    resize();
    // Stagger WebGL shader pre-compilation so multiple contexts never spike GPU on mount
    const compileTimer = window.setTimeout(() => {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Ignore if context was lost
      }
    }, 800);

    let target = 0;
    let p = 0;
    let active = false;

    const readScroll = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      target = clamp(-rect.top / scrollable, 0, 1);
      active = rect.bottom > -120 && rect.top < window.innerHeight + 120;
    };
    window.addEventListener("scroll", readScroll, { passive: true });
    readScroll();

    // Clicking the centered smoked-glass service card opens the Discord Contact Modal
    const handleClick = () => {
      if (active && p > 0.08 && p < 0.94) {
        onOpenContactRef.current();
      }
    };
    canvas.addEventListener("click", handleClick);

    let rafId = 0;
    let lastTime = performance.now();
    const qRot = new THREE.Quaternion();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (active) {
        const alpha = 1 - Math.exp(-dt * 14);
        p += (target - p) * alpha;
        if (Math.abs(target - p) < 0.0001) p = target;

        // SERVIÇOS / DIGITAIS fades in & slides smoothly as you begin scrolling through #servicos
        const hlIn = ease(span(p, 0.01, 0.12));
        const hlOut = 1 - ease(span(p, 0.90, 1.0));
        const hlAlpha = hlIn * hlOut;
        const run = mix(-36, 56, p);

        if (l1Ref.current) {
          l1Ref.current.style.opacity = String(hlAlpha);
          l1Ref.current.style.transform = `translate3d(${run}vw, 0, 0)`;
        }
        if (l2Ref.current) {
          l2Ref.current.style.opacity = String(hlAlpha);
          l2Ref.current.style.transform = `translate3d(${-run}vw, 0, 0)`;
        }

        // Ensure the last service card completely exits (u > 1.06) by p = 1.0 so no piece lingers on mobile!
        const N = serviceCards.length;
        const spacing = 0.25;
        const head = mix(0.06, 1.14 + (N - 1) * spacing, p);

        for (let i = 0; i < N; i++) {
          const card = serviceCards[i];
          const u = head - i * spacing; // 0 = enter bottom-right, 0.5 = center, 1 = exit top-left

          if (u <= 0.0 || u >= 1.06) {
            card.root.visible = false;
            continue;
          }

          card.root.visible = true;
          const uc = clamp(u, 0, 1);
          const angle = (uc - 0.5) * Math.PI; // -PI/2 -> 0 -> +PI/2
          const depthFactor = Math.cos(angle);

          // Responsive horizontal travel proportional to viewport width so cards stay on-screen while shattering!
          const travelX = Math.max(visibleWAtCenter * 0.92, 4.2);
          const enterScale = ease(span(u, 0.0, 0.16));
          const exitScale = 1 - ease(span(u, 0.80, 1.04));
          const smoothScale = Math.max(0.001, fitScale * enterScale * exitScale);
          card.root.scale.setScalar(smoothScale);

          const posX = -Math.sin(angle) * travelX;
          const posY = -Math.sin(angle) * 2.1;
          const posZ = -4.2 + depthFactor * 5.4;
          card.root.position.set(posX, posY, posZ);
          card.root.rotation.set(
            -Math.sin(angle) * 0.12,
            Math.sin(angle) * 0.36,
            -Math.sin(angle) * 0.06
          );

          // Visible on-screen shard assemble (0.12 -> 0.38) -> solid hold (0.38 -> 0.62) -> visible shatter (0.62 -> 0.92)
          const enterScatter = (1 - ease(span(uc, 0.12, 0.38))) * 0.95;
          const exitScatter = ease(span(uc, 0.62, 0.92)) * 1.25;
          const scatter = enterScatter + exitScatter;

          for (let s = 0; s < templates.length; s++) {
            const tpl = templates[s];
            const sg = card.shardGroups[s];
            sg.position.set(
              tpl.cx + tpl.flyDir.x * scatter,
              tpl.cy + tpl.flyDir.y * scatter,
              tpl.flyDir.z * scatter
            );
            qRot.setFromAxisAngle(tpl.rotAxis, tpl.rotAmount * scatter);
            sg.quaternion.copy(qRot);
          }
        }

        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      window.clearTimeout(compileTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("click", handleClick);
      for (const card of serviceCards) {
        card.tex.dispose();
        card.faceMat.dispose();
      }
      for (const tpl of templates) {
        tpl.extrudeGeo.dispose();
        tpl.faceGeo.dispose();
      }
      sharedGlassMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [isEn]);

  if (webglFallback) {
    const fallbackServices = isEn
      ? [
          {
            id: "01",
            title: "High-Converting Landing Pages",
            tag: "CONVERSION",
            desc: "Fast, strategic pages designed to communicate your offer with clarity, rank on Google, and turn visitors into leads.",
            cta: "START PROJECT →",
          },
          {
            id: "02",
            title: "Front-end Engineering",
            tag: "REACT / TS",
            desc: "Clean, scalable, and ultra-responsive interfaces built with React, TypeScript, Tailwind CSS, and fluid motion.",
            cta: "START PROJECT →",
          },
          {
            id: "03",
            title: "UI/UX Design & Prototyping",
            tag: "FIGMA",
            desc: "Minimalist, intentional layouts crafted for visual hierarchy, effortless reading, and smooth navigation on any device.",
            cta: "START PROJECT →",
          },
          {
            id: "04",
            title: "Technical SEO & Performance",
            tag: "LIGHTHOUSE",
            desc: "Semantic structure, metadata optimization, and Core Web Vitals tuning so your site loads almost instantaneously.",
            cta: "START PROJECT →",
          },
          {
            id: "05",
            title: "Web Systems & Automations",
            tag: "INTEGRATIONS",
            desc: "Custom lead forms, Discord and WhatsApp integrations, dashboards, and tailored web tools for your business.",
            cta: "START PROJECT →",
          },
        ]
      : [
          {
            id: "01",
            title: "Landing Pages de Alta Conversão",
            tag: "CONVERSÃO",
            desc: "Páginas rápidas e estratégicas pensadas para comunicar sua oferta com clareza, ranquear no Google e gerar clientes.",
            cta: "SOLICITAR →",
          },
          {
            id: "02",
            title: "Desenvolvimento Front-end",
            tag: "REACT / TS",
            desc: "Interfaces limpas, escaláveis e performáticas construídas com React, TypeScript, Tailwind CSS e animações fluidas.",
            cta: "SOLICITAR →",
          },
          {
            id: "03",
            title: "UI/UX Design & Prototipagem",
            tag: "FIGMA",
            desc: "Layouts minimalistas e intencionais focados em hierarquia visual, leitura fluida e navegação impecável em qualquer tela.",
            cta: "SOLICITAR →",
          },
          {
            id: "04",
            title: "SEO Técnico & Performance",
            tag: "LIGHTHOUSE",
            desc: "Estrutura semântica, carregamento instantâneo e boas práticas de busca para colocar seu negócio em destaque no Google.",
            cta: "SOLICITAR →",
          },
          {
            id: "05",
            title: "Sistemas Web & Integrações",
            tag: "AUTOMAÇÃO",
            desc: "Formulários integrados ao Discord e WhatsApp, painéis sob medida e soluções web criadas para o seu fluxo.",
            cta: "SOLICITAR →",
          },
        ];

    return (
      <section
        id="servicos"
        className="relative bg-transparent py-20 md:py-28 px-[18px] md:px-[32px]"
      >
        <div className="w-full max-w-[1380px] mx-auto">
          <div className="flex items-center justify-between pb-4 mb-10 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
            <span>02 / {isEn ? "SERVICES" : "SERVIÇOS"}</span>
            <span>{isEn ? "CLICK ANY CARD TO START" : "CLIQUE EM QUALQUER SERVIÇO"}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {fallbackServices.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={onOpenContact}
                className="text-left group rounded-2xl border border-[rgba(244,241,234,0.14)] bg-[#141418]/80 backdrop-blur-xl p-6 md:p-7 flex flex-col justify-between gap-6 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(244,241,234,0.3)] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between font-vante-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8d8b86] pb-4 mb-5 border-b border-[rgba(244,241,234,0.1)]">
                    <span>{s.id} / 05</span>
                    <span className="text-[#f4f1ea]/75">{s.tag}</span>
                  </div>
                  <h3 className="text-[22px] font-medium tracking-[-0.02em] text-[#f4f1ea] leading-snug mb-3">
                    {s.title}
                  </h3>
                  <p className="text-[14px] text-[#8d8b86] leading-relaxed">{s.desc}</p>
                </div>
                <span className="font-vante-mono text-[11px] uppercase tracking-[0.1em] text-[#f4f1ea] group-hover:translate-x-1 transition-transform inline-block">
                  {s.cta}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="servicos" className="relative bg-transparent">
      <div ref={trackRef} className="relative h-[270vh]">
        <div className="sticky top-0 h-screen h-[100svh] overflow-hidden bg-transparent select-none">
          {/* Top section label */}
          <div className="relative z-20 w-full max-w-[1380px] mx-auto px-[18px] md:px-[32px] pt-[84px] md:pt-[92px]">
            <div className="flex items-center justify-between pb-4 border-b border-[rgba(244,241,234,0.14)] font-vante-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b86]">
              <span>02 / {isEn ? "SERVICES" : "SERVIÇOS"}</span>
              <span>{isEn ? "CLICK ANY GLASS CARD TO START" : "CLIQUE EM QUALQUER SERVIÇO"}</span>
            </div>
          </div>

          {/* Crisp opposite-sliding SERVIÇOS / DIGITAIS headline */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              ref={l1Ref}
              className="absolute left-0 right-0 font-normal leading-none tracking-[-0.055em] whitespace-nowrap text-center will-change-transform text-[#f4f1ea] opacity-0"
              style={{
                fontSize: "clamp(42px, 6.7vw, 130px)",
                top: "calc(50% - 0.96em)",
              }}
            >
              <span className="inline-block mr-[14vw]">
                {isEn ? "DIGITAL" : "SERVIÇOS"}
              </span>
            </div>
            <div
              ref={l2Ref}
              className="absolute left-0 right-0 font-normal leading-none tracking-[-0.055em] whitespace-nowrap text-center will-change-transform text-[#f4f1ea] opacity-0"
              style={{
                fontSize: "clamp(42px, 6.7vw, 130px)",
                top: "calc(50% + 0.04em)",
              }}
            >
              <span className="inline-block ml-[14vw]">
                {isEn ? "SERVICES" : "DIGITAIS"}
              </span>
            </div>
          </div>

          {/* Real 3D Facet Smoked-Glass Services Ribbon Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block z-10 cursor-pointer"
          />
        </div>
      </div>
    </section>
  );
};

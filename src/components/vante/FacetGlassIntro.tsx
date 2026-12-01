import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useLanguage } from "@/contexts/LanguageContext";

interface FacetGlassIntroProps {
  scrollProgressRef: MutableRefObject<number>;
  onOpenContact: () => void;
  onScrollToProjects: () => void;
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeInCubic = (t: number) => t * t * t;
const easeOutBack = (t: number) => {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};

type Pt = [number, number];
type HoverBtn = "none" | "projects" | "contact";

interface ButtonRects {
  projects: { uMin: number; uMax: number; vMin: number; vMax: number };
  contact: { uMin: number; uMax: number; vMin: number; vMax: number };
}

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

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Draw Douglas's hero content + embedded buttons directly onto the glass canvas
function drawPanelCanvas(
  canvas: HTMLCanvasElement,
  panelW: number,
  panelH: number,
  isPortrait: boolean,
  isEn: boolean,
  hoveredBtn: HoverBtn
): ButtonRects {
  const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1.5));
  const targetW = Math.round(panelW * dpr);
  const targetH = Math.round(panelH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d");
  const fallbackRects: ButtonRects = {
    projects: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
    contact: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
  };
  if (!ctx) return fallbackRects;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, panelW, panelH);

  const S = panelW / (isPortrait ? 520 : 1480);
  const padX = isPortrait ? panelW * 0.08 : panelW * 0.065;
  const padY = isPortrait ? panelH * 0.08 : panelH * 0.11;

  // Faint architectural grid printed into the glass
  ctx.strokeStyle = "rgba(244, 241, 234, 0.04)";
  ctx.lineWidth = 1;
  const step = Math.max(44, Math.round(58 * S));
  for (let x = step; x < panelW; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, panelH);
    ctx.stroke();
  }
  for (let y = step; y < panelH; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(panelW, y);
    ctx.stroke();
  }

  // Eyebrow
  const eyebrowSize = Math.max(10, Math.round(11.5 * S));
  ctx.font = `500 ${eyebrowSize}px "IBM Plex Mono", monospace`;
  ctx.fillStyle = "rgba(244, 241, 234, 0.45)";
  ctx.textBaseline = "top";
  const eyebrowText = isEn
    ? "FRONT-END DEVELOPER  •  UI/UX & MOTION"
    : "DESENVOLVEDOR FRONT-END  •  UI/UX & MOTION";
  ctx.fillText(eyebrowText, padX, padY);

  // Main Headline
  const headlineSize = isPortrait
    ? Math.min(panelW * 0.125, panelH * 0.1)
    : Math.min(panelW * 0.072, panelH * 0.19);
  ctx.font = `500 ${headlineSize}px "Inter Tight", system-ui, sans-serif`;

  const line1 = isEn ? "Hi, I\u2019m" : "Oi, eu sou";
  const line2 = isEn ? "Douglas." : "o Douglas.";
  const headTop = padY + eyebrowSize + (isPortrait ? 32 : 36 * S);

  const grad = ctx.createLinearGradient(0, headTop, 0, headTop + headlineSize * 2.1);
  grad.addColorStop(0, "#f4f1ea");
  grad.addColorStop(1, "#b4b2ad");
  ctx.fillStyle = grad;
  ctx.fillText(line1, padX, headTop);
  ctx.fillText(line2, padX, headTop + headlineSize * 0.98);

  // Subtitle
  const subSize = Math.max(13, Math.round((isPortrait ? 15 : 18) * S));
  ctx.font = `400 ${subSize}px "Inter Tight", system-ui, sans-serif`;
  ctx.fillStyle = "rgba(244, 241, 234, 0.6)";
  const subLines = isEn
    ? [
        "Building modern, fast, and scalable interfaces,",
        "high-converting landing pages & digital products.",
      ]
    : [
        "Criando interfaces modernas, rápidas e escaláveis,",
        "landing pages que vendem e produtos digitais.",
      ];
  const subTop = headTop + headlineSize * 2.18;
  subLines.forEach((line, idx) => {
    ctx.fillText(line, padX, subTop + idx * subSize * 1.48);
  });

  // Embedded Buttons printed directly into the glass!
  const btnFontSize = Math.max(10.5, Math.round((isPortrait ? 11.5 : 12.5) * S));
  ctx.font = `500 ${btnFontSize}px "IBM Plex Mono", monospace`;

  const projLabel = isEn ? "EXPLORE WORK ↓" : "VER PROJETOS ↓";
  const contactLabel = isEn ? "LET'S TALK  →" : "FALAR COMIGO  →";

  const btnH = Math.max(36, Math.round((isPortrait ? 38 : 42) * S));
  const btnPadX = Math.max(18, Math.round(22 * S));
  const projW = ctx.measureText(projLabel).width + btnPadX * 2;
  const btnY = isPortrait
    ? panelH - padY * 1.15 - btnH - 28
    : subTop + subLines.length * subSize * 1.48 + Math.max(24, 32 * S);

  // 1) "VER PROJETOS ↓" embedded pill (monochrome smoked-glass hover, no green)
  fillRoundedRect(ctx, padX, btnY, projW, btnH, 6);
  if (hoveredBtn === "projects") {
    ctx.fillStyle = "rgba(244, 241, 234, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 241, 234, 0.9)";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
  } else {
    ctx.fillStyle = "rgba(244, 241, 234, 0.06)";
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 241, 234, 0.32)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#f4f1ea";
  }
  ctx.textBaseline = "middle";
  ctx.fillText(projLabel, padX + btnPadX, btnY + btnH * 0.52);

  // 2) "FALAR COMIGO →" embedded underline link
  const contactX = padX + projW + Math.max(20, Math.round(28 * S));
  const contactW = ctx.measureText(contactLabel).width;
  ctx.fillStyle = hoveredBtn === "contact" ? "#f4f1ea" : "rgba(244, 241, 234, 0.82)";
  ctx.fillText(contactLabel, contactX, btnY + btnH * 0.52);

  ctx.strokeStyle =
    hoveredBtn === "contact" ? "#f4f1ea" : "rgba(244, 241, 234, 0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contactX, btnY + btnH * 0.52 + btnFontSize * 0.85);
  ctx.lineTo(contactX + contactW, btnY + btnH * 0.52 + btnFontSize * 0.85);
  ctx.stroke();

  // Bottom bar metadata printed inside the glass
  const footSize = Math.max(10, Math.round(11 * S));
  ctx.font = `400 ${footSize}px "IBM Plex Mono", monospace`;
  ctx.fillStyle = "rgba(244, 241, 234, 0.36)";
  ctx.textBaseline = "bottom";
  ctx.fillText("© DOUGLZ.DEV", padX, panelH - padY * 0.55);

  const rightText = isEn ? "SCROLL TO SHATTER ↓" : "ROLE PARA ESTILHAÇAR ↓";
  const rightW = ctx.measureText(rightText).width;
  ctx.fillText(rightText, panelW - padX - rightW, panelH - padY * 0.55);

  // Convert canvas pixel rects to Three.js UV space (u: 0..1 left-to-right, v: 0..1 bottom-to-top)
  const toUV = (x: number, y: number, w: number, h: number) => ({
    uMin: x / panelW,
    uMax: (x + w) / panelW,
    vMin: 1 - (y + h) / panelH,
    vMax: 1 - y / panelH,
  });

  return {
    projects: toUV(padX, btnY, projW, btnH),
    contact: toUV(contactX - 6, btnY, contactW + 12, btnH),
  };
}

export const FacetGlassIntro = ({
  scrollProgressRef,
  onOpenContact,
  onScrollToProjects,
}: FacetGlassIntroProps) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onOpenContactRef = useRef(onOpenContact);
  const onScrollToProjectsRef = useRef(onScrollToProjects);
  onOpenContactRef.current = onOpenContact;
  onScrollToProjectsRef.current = onScrollToProjects;

  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setFallbackMode(true);
      return;
    }

    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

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
        setFallbackMode(true);
        return;
      }
    }

    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 10, 5000);

    // Sweet-spot studio lighting: lush smoked-glass reflection without white blowout
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.42;
    if (scene.environmentRotation) {
      scene.environmentRotation.x = -0.10;
    }

    const keyLight = new THREE.DirectionalLight(0xeef3ff, 0.92);
    keyLight.position.set(-420, 500, 600);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8a8ff, 0.45);
    rimLight.position.set(420, -320, 420);
    scene.add(rimLight);

    const slabGroup = new THREE.Group();
    scene.add(slabGroup);

    const cursorUniforms = {
      uCursor: { value: new THREE.Vector3(0, 0, 0) },
      uCursorAlpha: { value: 0 },
      uGlowScale: { value: 300 },
    };

    interface ShardObj {
      group: THREE.Group;
      glassMesh: THREE.Mesh;
      faceMesh: THREE.Mesh;
      glassMat: THREE.MeshPhysicalMaterial;
      centroid: THREE.Vector2;
      zSpring: number;
      zVel: number;
      rxSpring: number;
      rySpring: number;
      rxVel: number;
      ryVel: number;
      driftPhase: number;
      flyDir: THREE.Vector3;
      rotAxis: THREE.Vector3;
      rotAmount: number;
      stagger: number;
    }

    let shards: ShardObj[] = [];
    const contentCanvas = document.createElement("canvas");
    let panelTex: THREE.CanvasTexture | null = null;
    let panelW = 1000;
    let panelH = 600;
    let isPortrait = false;
    let scaleS = 1;
    let btnRects: ButtonRects = {
      projects: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
      contact: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
    };
    let hoveredBtn: HoverBtn = "none";

    function redrawContent(nextBtn: HoverBtn) {
      btnRects = drawPanelCanvas(contentCanvas, panelW, panelH, isPortrait, isEn, nextBtn);
      if (panelTex) {
        panelTex.needsUpdate = true;
      }
    }

    function disposeShards() {
      for (const s of shards) {
        s.glassMesh.geometry.dispose();
        s.faceMesh.geometry.dispose();
        s.glassMat.dispose();
        (s.faceMesh.material as THREE.Material).dispose();
        slabGroup.remove(s.group);
      }
      shards = [];
      if (panelTex) {
        panelTex.dispose();
        panelTex = null;
      }
    }

    function buildScene() {
      disposeShards();

      const W = window.innerWidth;
      const H = window.innerHeight;
      isPortrait = H > W * 1.05;
      const isMobile = W < 768;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2));
      renderer.setSize(W, H, false);

      camera.aspect = W / H;
      const fovRad = (camera.fov * Math.PI) / 180;
      const camZ = H / (2 * Math.tan(fovRad / 2));
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      const sideMargin = isPortrait ? 16 : Math.max(36, W * 0.055);
      const topMargin = isPortrait ? 84 : Math.max(92, H * 0.12);
      const bottomMargin = isPortrait ? 28 : Math.max(48, H * 0.09);

      panelW = Math.max(280, W - sideMargin * 2);
      panelH = Math.max(320, H - topMargin - bottomMargin);
      scaleS = panelW / (isPortrait ? 600 : 1650);
      cursorUniforms.uGlowScale.value = 300 * scaleS;

      slabGroup.position.set(0, (bottomMargin - topMargin) * 0.5, 0);

      btnRects = drawPanelCanvas(contentCanvas, panelW, panelH, isPortrait, isEn, hoveredBtn);
      panelTex = new THREE.CanvasTexture(contentCanvas);
      panelTex.colorSpace = THREE.SRGBColorSpace;
      panelTex.minFilter = THREE.LinearFilter;
      panelTex.magFilter = THREE.LinearFilter;
      panelTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      panelTex.needsUpdate = true;

      const mapPt = (nx: number, ny: number): Pt => {
        const px = isPortrait ? ny : nx;
        const py = isPortrait ? nx : ny;
        return [(px - 0.5) * panelW, (0.5 - py) * panelH];
      };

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

      const gap = Math.max(5, (isPortrait ? 9.5 : 12.5) * scaleS);
      const cornerRadius = Math.max(10, 18 * scaleS);
      const depth = Math.max(7, 13 * scaleS);
      const bevel = Math.max(1.5, 2.6 * scaleS);

      cellPolys.forEach((poly, idx) => {
        let cx = 0;
        let cy = 0;
        for (const [x, y] of poly) {
          cx += x;
          cy += y;
        }
        cx /= poly.length;
        cy /= poly.length;

        const inset = insetPolygon(poly, gap * 0.5);
        const localPts: Pt[] = inset.map(([x, y]) => [x - cx, y - cy]);
        const shape = roundedShape(localPts, cornerRadius);

        const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: isMobile ? 1 : 2,
          curveSegments: isMobile ? 4 : 8,
        });
        extrudeGeo.translate(0, 0, -depth * 0.5);

        // Lush charcoal smoked-glass material (lighter shader on mobile for 60fps!)
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0x1a1a20,
          roughness: 0.34,
          metalness: 0.05,
          clearcoat: isMobile ? 0.58 : 0.72,
          clearcoatRoughness: 0.14,
          specularIntensity: 0.72,
          iridescence: isMobile ? 0 : 0.55,
          iridescenceIOR: 1.3,
          iridescenceThicknessRange: [250, 650],
          envMapIntensity: 1.05,
        });

        glassMat.customProgramCacheKey = () => "facet-smoked-glass-intro-v1";
        glassMat.onBeforeCompile = (shader) => {
          shader.uniforms.uCursor = cursorUniforms.uCursor;
          shader.uniforms.uCursorAlpha = cursorUniforms.uCursorAlpha;
          shader.uniforms.uGlowScale = cursorUniforms.uGlowScale;
          shader.vertexShader = shader.vertexShader
            .replace(
              "#include <common>",
              `#include <common>\nvarying vec3 vWorldPos;`
            )
            .replace(
              "#include <worldpos_vertex>",
              `#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
            );
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <common>",
              `#include <common>\nuniform vec3 uCursor;\nuniform float uCursorAlpha;\nuniform float uGlowScale;\nvarying vec3 vWorldPos;`
            )
            .replace(
              "#include <emissivemap_fragment>",
              `#include <emissivemap_fragment>\nfloat dCur = distance(vWorldPos.xy, uCursor.xy) / max(uGlowScale, 1.0);\nfloat curGlow = exp(-1.6 * dCur * dCur) * uCursorAlpha;\ntotalEmissiveRadiance += vec3(0.42, 0.37, 0.62) * 0.13 * curGlow;`
            );
        };

        const glassMesh = new THREE.Mesh(extrudeGeo, glassMat);

        const faceGeo = new THREE.ShapeGeometry(shape, 8);
        const posAttr = faceGeo.attributes.position as THREE.BufferAttribute;
        const uvArr = new Float32Array(posAttr.count * 2);
        for (let k = 0; k < posAttr.count; k++) {
          const lx = posAttr.getX(k);
          const ly = posAttr.getY(k);
          const wx = lx + cx;
          const wy = ly + cy;
          uvArr[k * 2] = wx / panelW + 0.5;
          uvArr[k * 2 + 1] = wy / panelH + 0.5;
        }
        faceGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

        const faceMat = new THREE.MeshBasicMaterial({
          map: panelTex,
          transparent: true,
          depthWrite: false,
        });
        const faceMesh = new THREE.Mesh(faceGeo, faceMat);
        faceMesh.position.z = depth * 0.5 + bevel + 0.6;

        const group = new THREE.Group();
        group.position.set(cx, cy, 0);
        group.add(glassMesh);
        group.add(faceMesh);
        slabGroup.add(group);

        const dirX = cx / Math.max(panelW * 0.4, 1);
        const dirY = cy / Math.max(panelH * 0.4, 1);
        const flyDir = new THREE.Vector3(
          dirX * panelW * 0.65 + (idx % 2 === 0 ? -90 : 90) * scaleS,
          dirY * panelH * 0.45 - 240 * scaleS,
          (420 + ((idx * 85) % 320)) * scaleS
        );
        const rotAxis = new THREE.Vector3(
          (idx % 3) - 1 + 0.35,
          ((idx + 1) % 3) - 1 - 0.25,
          0.4 * (idx % 2 === 0 ? 1 : -1)
        ).normalize();

        shards.push({
          group,
          glassMesh,
          faceMesh,
          glassMat,
          centroid: new THREE.Vector2(cx, cy),
          zSpring: 0,
          zVel: 0,
          rxSpring: 0,
          rySpring: 0,
          rxVel: 0,
          ryVel: 0,
          driftPhase: idx * 1.35,
          flyDir,
          rotAxis,
          rotAmount: 1.9 + idx * 0.28,
          stagger: idx * 0.012,
        });
      });
    }

    buildScene();

    const pointerNDC = new THREE.Vector2(99, 99);
    const pointerNorm = new THREE.Vector2(0, 0);
    let pointerInside = false;
    let cursorAlpha = 0;
    let tiltX = 0;
    let tiltY = 0;
    const raycaster = new THREE.Raycaster();
    let hoveredShard: ShardObj | null = null;
    const hitLocal = new THREE.Vector3();

    const checkButtonHit = (uv: THREE.Vector2 | undefined): HoverBtn => {
      if (!uv) return "none";
      const { projects, contact } = btnRects;
      if (
        uv.x >= projects.uMin &&
        uv.x <= projects.uMax &&
        uv.y >= projects.vMin &&
        uv.y <= projects.vMax
      ) {
        return "projects";
      }
      if (
        uv.x >= contact.uMin &&
        uv.x <= contact.uMax &&
        uv.y >= contact.vMin &&
        uv.y <= contact.vMax
      ) {
        return "contact";
      }
      return "none";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (scrollProgressRef.current > 0.14) return;
      const W = window.innerWidth;
      const H = window.innerHeight;
      pointerInside = true;
      pointerNorm.set((e.clientX / W) * 2 - 1, (e.clientY / H) * 2 - 1);
      pointerNDC.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1);
      cursorUniforms.uCursor.value.set(
        e.clientX - W * 0.5,
        H * 0.5 - e.clientY,
        0
      );
    };

    const onPointerLeave = () => {
      pointerInside = false;
      hoveredShard = null;
      if (hoveredBtn !== "none") {
        hoveredBtn = "none";
        redrawContent("none");
        wrapper.style.cursor = "";
      }
    };

    const onClick = (e: MouseEvent) => {
      if (scrollProgressRef.current > 0.04) return;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const clickNDC = new THREE.Vector2(
        (e.clientX / W) * 2 - 1,
        -(e.clientY / H) * 2 + 1
      );
      raycaster.setFromCamera(clickNDC, camera);
      const faceHits = raycaster.intersectObjects(
        shards.map((s) => s.faceMesh),
        false
      );
      if (faceHits.length > 0) {
        const hitBtn = checkButtonHit(faceHits[0].uv);
        if (hitBtn === "projects") {
          onScrollToProjectsRef.current();
        } else if (hitBtn === "contact") {
          onOpenContactRef.current();
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);
    window.addEventListener("resize", buildScene);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;
    const qRot = new THREE.Quaternion();
    const eRot = new THREE.Euler();
    const qHover = new THREE.Quaternion();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsedSec = (now - startTime) * 0.001;

      const pp = scrollProgressRef.current;

      if (pp >= 0.19) {
        if (wrapper.style.opacity !== "0") {
          wrapper.style.opacity = "0";
          wrapper.style.pointerEvents = "none";
        }
        rafId = requestAnimationFrame(animate);
        return;
      }

      if (wrapper.style.opacity !== "1") {
        wrapper.style.opacity = "1";
      }
      wrapper.style.pointerEvents = pp < 0.04 ? "auto" : "none";

      // Keep lush glass feel while clamping upward tilt when pointer is at the bottom so it never washes out
      const targetTiltY = pointerInside ? pointerNorm.x * 0.11 - 0.02 : 0;
      const rawTiltX = pointerInside ? -pointerNorm.y * 0.065 + 0.012 : 0;
      const targetTiltX = Math.max(-0.022, rawTiltX);
      const tiltLerp = 1 - Math.exp(-dt / 0.26);
      tiltX += (targetTiltX - tiltX) * tiltLerp;
      tiltY += (targetTiltY - tiltY) * tiltLerp;
      slabGroup.rotation.set(tiltX, tiltY, 0);

      // Gently soften keyLight only when cursor moves toward bottom of viewport
      const bottomFactor = pointerInside ? clamp((pointerNorm.y - 0.15) / 0.85, 0, 1) : 0;
      const targetKey = 0.92 - bottomFactor * 0.35;
      keyLight.intensity += (targetKey - keyLight.intensity) * Math.min(1, dt * 8);

      const targetCursorAlpha = pointerInside && pp < 0.03 ? 1 : 0;
      cursorAlpha += (targetCursorAlpha - cursorAlpha) * Math.min(1, dt * 8);
      cursorUniforms.uCursorAlpha.value = cursorAlpha;

      // Raycast shard hover + embedded button hover
      hoveredShard = null;
      let nextBtn: HoverBtn = "none";
      if (pointerInside && pp < 0.03) {
        raycaster.setFromCamera(pointerNDC, camera);
        const faceHits = raycaster.intersectObjects(
          shards.map((s) => s.faceMesh),
          false
        );
        if (faceHits.length > 0) {
          const hitMesh = faceHits[0].object;
          hoveredShard = shards.find((s) => s.faceMesh === hitMesh) || null;
          if (hoveredShard) {
            hitLocal.copy(faceHits[0].point);
            hoveredShard.group.worldToLocal(hitLocal);
          }
          nextBtn = checkButtonHit(faceHits[0].uv);
        }
      }

      if (nextBtn !== hoveredBtn) {
        hoveredBtn = nextBtn;
        redrawContent(nextBtn);
        wrapper.style.cursor = nextBtn !== "none" ? "pointer" : "";
      }

      const tSec = now * 0.001;
      const k = 170;
      const c = 19;

      for (const s of shards) {
        const isHovered = s === hoveredShard;
        const idleZ = Math.sin(tSec * 0.9 + s.driftPhase) * 3.0 * scaleS;

        const targetZ = isHovered ? 40 * scaleS : 0;
        const targetRx = isHovered
          ? clamp(hitLocal.y / Math.max(panelH * 0.25, 1), -1, 1) * 0.14
          : 0;
        const targetRy = isHovered
          ? clamp(-hitLocal.x / Math.max(panelW * 0.25, 1), -1, 1) * 0.14
          : 0;

        s.zVel += ((targetZ - s.zSpring) * k - s.zVel * c) * dt;
        s.zSpring += s.zVel * dt;

        s.rxVel += ((targetRx - s.rxSpring) * k - s.rxVel * c) * dt;
        s.rxSpring += s.rxVel * dt;

        s.ryVel += ((targetRy - s.rySpring) * k - s.ryVel * c) * dt;
        s.rySpring += s.ryVel * dt;

        // Subtle, legible sheen boost on hover
        const targetIrid = isHovered ? 0.78 : 0.42;
        const targetEnv = isHovered ? 1.25 : 0.85;
        s.glassMat.iridescence += (targetIrid - s.glassMat.iridescence) * Math.min(1, dt * 10);
        s.glassMat.envMapIntensity += (targetEnv - s.glassMat.envMapIntensity) * Math.min(1, dt * 10);

        // Unhurried, cinematic load fly-in assembly (~1.65s + stagger) + scroll-driven shatter
        const loadT = clamp((elapsedSec - 0.12 - s.stagger * 8.0) / 1.65, 0, 1);
        const loadRem = 1 - easeOutBack(loadT);

        const shT = span(pp, 0.01 + s.stagger, 0.15 + s.stagger);
        const shEased = easeInCubic(shT);

        const combined = loadRem * 1.15 + shEased;

        const posX = s.centroid.x + s.flyDir.x * combined;
        const posY =
          s.centroid.y + s.flyDir.y * combined - 260 * scaleS * shEased * shEased;
        const posZ = idleZ + s.zSpring + s.flyDir.z * combined;
        s.group.position.set(posX, posY, posZ);

        eRot.set(s.rxSpring, s.rySpring, 0);
        qHover.setFromEuler(eRot);
        qRot.setFromAxisAngle(s.rotAxis, s.rotAmount * combined);
        s.group.quaternion.copy(qRot).multiply(qHover);

        s.group.visible = shT < 0.99;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("resize", buildScene);
      disposeShards();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [isEn, scrollProgressRef]);

  if (fallbackMode) {
    return (
      <div className="relative z-20 w-full min-h-[100svh] flex items-center justify-center px-5 sm:px-8 pt-24 pb-12">
        <div
          className="relative w-full max-w-4xl rounded-2xl border border-[rgba(244,241,234,0.18)] p-8 sm:p-14 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          style={{
            background:
              "linear-gradient(145deg, rgba(32,32,40,0.86) 0%, rgba(18,18,23,0.92) 55%, rgba(12,12,16,0.96) 100%)",
          }}
        >
          {/* Specular top bevel sheen + lavender smoked-glass glow */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
          <div
            className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full opacity-35"
            style={{
              background:
                "radial-gradient(circle, rgba(168,150,255,0.28) 0%, transparent 70%)",
            }}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
          >
            <path
              d="M270 0 L410 245 L330 500 M550 0 L510 220 L740 240 L840 0 M410 245 L510 220 M740 240 L670 500"
              fill="none"
              stroke="#f4f1ea"
              strokeWidth="1.2"
            />
          </svg>
          <div className="relative z-10">
            <p className="font-vante-mono text-[11px] uppercase tracking-[0.16em] text-[#8d8b86] mb-4">
              {isEn ? "FRONT-END DEVELOPER • UI/UX" : "DESENVOLVEDOR FRONT-END • UI/UX"}
            </p>
            <h1
              className="font-normal tracking-[-0.045em] leading-[1.02] text-[#f4f1ea] mb-5"
              style={{ fontSize: "clamp(2.4rem, 6vw, 4.8rem)" }}
            >
              {isEn ? "Hi, I\u2019m Douglas." : "Oi, eu sou o Douglas."}
            </h1>
            <p className="max-w-lg text-sm sm:text-base text-[#8d8b86] mb-8 leading-relaxed">
              {isEn
                ? "Building modern, fast, and scalable interfaces, high-converting landing pages & digital products."
                : "Criando interfaces modernas, rápidas e escaláveis, landing pages que vendem e produtos digitais."}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onScrollToProjects}
                className="h-[42px] px-6 rounded-md border border-[rgba(244,241,234,0.4)] bg-white/[0.06] hover:bg-white/[0.12] transition-colors font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] cursor-pointer"
              >
                {isEn ? "Explore Work ↓" : "Ver Projetos ↓"}
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                className="h-[42px] px-6 rounded-md border border-[rgba(244,241,234,0.2)] hover:border-[rgba(244,241,234,0.45)] transition-colors font-vante-mono text-[11px] uppercase tracking-[0.08em] text-[#f4f1ea] cursor-pointer"
              >
                {isEn ? "Let\u2019s Talk →" : "Falar Comigo →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 z-20 transition-opacity duration-200"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

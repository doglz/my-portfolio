import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useLanguage } from "@/contexts/LanguageContext";

interface FacetGlassContactProps {
  onOpenContact: () => void;
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOutBack = (t: number) => {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
type Pt = [number, number];
type HoverBtn = "none" | "contact" | "instagram";

interface ButtonRects {
  contact: { uMin: number; uMax: number; vMin: number; vMax: number };
  instagram: { uMin: number; uMax: number; vMin: number; vMax: number };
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

function drawContactCanvas(
  canvas: HTMLCanvasElement,
  panelW: number,
  panelH: number,
  isMobile: boolean,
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
  const empty: ButtonRects = {
    contact: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
    instagram: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
  };
  if (!ctx) return empty;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, panelW, panelH);

  const S = panelW / (isMobile ? 480 : 1280);
  const padX = isMobile ? panelW * 0.08 : panelW * 0.065;
  const padY = isMobile ? panelH * 0.1 : panelH * 0.14;

  // Faint glass grid
  ctx.strokeStyle = "rgba(244, 241, 234, 0.04)";
  ctx.lineWidth = 1;
  const step = Math.max(44, Math.round(56 * S));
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
  const eyebrowSize = Math.max(11, Math.round((isMobile ? 12.5 : 13) * S));
  ctx.font = `500 ${eyebrowSize}px "IBM Plex Mono", monospace`;
  ctx.fillStyle = "rgba(244, 241, 234, 0.5)";
  ctx.textBaseline = "top";
  ctx.fillText(
    isEn ? "03 / DIRECT CONTACT" : "03 / CONTATO DIRETO",
    padX,
    padY
  );

  // Larger, high-impact Headline fitted cleanly inside panelW - padX * 2
  const headSize = isMobile
    ? Math.min(panelW * 0.095, panelH * 0.125)
    : Math.min(panelW * 0.068, panelH * 0.22);
  ctx.font = `500 ${headSize}px "Inter Tight", system-ui, sans-serif`;
  const line1 = isEn ? "Let\u2019s build something" : "Vamos construir algo";
  const line2 = isEn ? "sharp together." : "marcante juntos.";
  const headTop = padY + eyebrowSize + (isMobile ? 22 : 26 * S);

  const grad = ctx.createLinearGradient(0, headTop, 0, headTop + headSize * 2.1);
  grad.addColorStop(0, "#f4f1ea");
  grad.addColorStop(1, "#b2b0ab");
  ctx.fillStyle = grad;
  ctx.fillText(line1, padX, headTop);
  ctx.fillText(line2, padX, headTop + headSize * 1.04);

  // Larger word-wrapped Subcopy
  const subSize = Math.max(14, Math.round((isMobile ? 16 : 19) * S));
  ctx.font = `400 ${subSize}px "Inter Tight", system-ui, sans-serif`;
  ctx.fillStyle = "rgba(244, 241, 234, 0.65)";
  const subText = isEn
    ? "Send a message directly through the form and I will reply shortly."
    : "Envie uma mensagem direta pelo formulário e eu te respondo em breve.";
  const subWords = subText.split(" ");
  const subLines: string[] = [];
  let curLine = "";
  for (const w of subWords) {
    const test = curLine ? `${curLine} ${w}` : w;
    if (ctx.measureText(test).width > panelW - padX * 2) {
      if (curLine) subLines.push(curLine);
      curLine = w;
    } else {
      curLine = test;
    }
  }
  if (curLine) subLines.push(curLine);

  const subTop = headTop + headSize * 2.26;
  subLines.slice(0, 3).forEach((l, i) => {
    ctx.fillText(l, padX, subTop + i * subSize * 1.48);
  });

  // Bigger, more prominent embedded buttons inside the glass
  const btnFontSize = Math.max(12, Math.round((isMobile ? 13 : 13.5) * S));
  ctx.font = `500 ${btnFontSize}px "IBM Plex Mono", monospace`;

  const contactLabel = isEn ? "• LET'S TALK  →" : "• FALAR COMIGO  →";
  const igLabel = "INSTAGRAM  ↗";

  const btnH = Math.max(46, Math.round((isMobile ? 48 : 50) * S));
  const btnPadX = Math.max(18, Math.round((isMobile ? 20 : 26) * S));
  const contactW = ctx.measureText(contactLabel).width + btnPadX * 2;
  const btnY = panelH - padY - btnH;

  // 1) Falar Comigo glass pill
  fillRoundedRect(ctx, padX, btnY, contactW, btnH, 6);
  if (hoveredBtn === "contact") {
    ctx.fillStyle = "rgba(244, 241, 234, 0.18)";
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 241, 234, 0.92)";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
  } else {
    ctx.fillStyle = "rgba(244, 241, 234, 0.07)";
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 241, 234, 0.38)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#f4f1ea";
  }
  ctx.textBaseline = "middle";
  ctx.fillText(contactLabel, padX + btnPadX, btnY + btnH * 0.52);

  // 2) Instagram link
  const igX = padX + contactW + Math.max(18, Math.round(26 * S));
  const igW = ctx.measureText(igLabel).width;
  ctx.fillStyle = hoveredBtn === "instagram" ? "#f4f1ea" : "rgba(244, 241, 234, 0.78)";
  ctx.fillText(igLabel, igX, btnY + btnH * 0.52);
  ctx.strokeStyle =
    hoveredBtn === "instagram" ? "#f4f1ea" : "rgba(244, 241, 234, 0.28)";
  ctx.beginPath();
  ctx.moveTo(igX, btnY + btnH * 0.52 + btnFontSize * 0.85);
  ctx.lineTo(igX + igW, btnY + btnH * 0.52 + btnFontSize * 0.85);
  ctx.stroke();

  const toUV = (x: number, y: number, w: number, h: number) => ({
    uMin: x / panelW,
    uMax: (x + w) / panelW,
    vMin: 1 - (y + h) / panelH,
    vMax: 1 - y / panelH,
  });

  return {
    contact: toUV(padX, btnY, contactW, btnH),
    instagram: toUV(igX - 6, btnY, igW + 12, btnH),
  };
}

export const FacetGlassContact = ({ onOpenContact }: FacetGlassContactProps) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onOpenContactRef = useRef(onOpenContact);
  onOpenContactRef.current = onOpenContact;
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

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
      uGlowScale: { value: 260 },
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
    let panelH = 440;
    let isMobile = false;
    let scaleS = 1;
    let btnRects: ButtonRects = {
      contact: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
      instagram: { uMin: 0, uMax: 0, vMin: 0, vMax: 0 },
    };
    let hoveredBtn: HoverBtn = "none";

    function redrawContent(nextBtn: HoverBtn) {
      btnRects = drawContactCanvas(contentCanvas, panelW, panelH, isMobile, isEn, nextBtn);
      if (panelTex) panelTex.needsUpdate = true;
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
      const rect = container.getBoundingClientRect();
      const W = Math.max(300, rect.width);
      const H = Math.max(320, rect.height);
      isMobile = W < 640;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2));
      renderer.setSize(W, H, false);

      camera.aspect = W / H;
      const fovRad = (camera.fov * Math.PI) / 180;
      const camZ = H / (2 * Math.tan(fovRad / 2));
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      panelW = W * 0.94;
      panelH = H * 0.88;
      scaleS = panelW / (isMobile ? 520 : 1400);
      cursorUniforms.uGlowScale.value = 280 * scaleS;

      btnRects = drawContactCanvas(contentCanvas, panelW, panelH, isMobile, isEn, hoveredBtn);
      panelTex = new THREE.CanvasTexture(contentCanvas);
      panelTex.colorSpace = THREE.SRGBColorSpace;
      panelTex.minFilter = THREE.LinearFilter;
      panelTex.magFilter = THREE.LinearFilter;
      panelTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      panelTex.needsUpdate = true;

      const mapPt = (nx: number, ny: number): Pt => [
        (nx - 0.5) * panelW,
        (0.5 - ny) * panelH,
      ];

      const TL = mapPt(0, 0);
      const TR = mapPt(1, 0);
      const BR = mapPt(1, 1);
      const BL = mapPt(0, 1);
      const tAB = mapPt(0.26, 0);
      const tBC = mapPt(0.56, 0);
      const tCE = mapPt(0.84, 0);
      const bAD = mapPt(0.36, 1);
      const bDE = mapPt(0.82, 1);
      const J0 = mapPt(0.40, 0.68);
      const J1 = mapPt(0.52, 0.56);
      const J2 = mapPt(0.72, 0.46);

      // 3-shard Facet glass cut on mobile (diagonal cut + vertical split), 5-shard Facet on desktop
      const mLeft = mapPt(0, 0.70);
      const mRight = mapPt(1, 0.56);
      const mMid = mapPt(0.52, 0.63);
      const mTopSplit = mapPt(0.58, 0);

      const cellPolys: Pt[][] = isMobile
        ? [
            [TL, mTopSplit, mMid, mLeft],
            [mTopSplit, TR, mRight, mMid],
            [mLeft, mMid, mRight, BR, BL],
          ]
        : [
            [TL, tAB, J0, bAD, BL],
            [tAB, tBC, J1, J0],
            [tBC, tCE, J2, J1],
            [J0, J1, J2, bDE, bAD],
            [tCE, TR, BR, bDE, J2],
          ];

      const gap = Math.max(4, (isMobile ? 6.5 : 9.5) * scaleS);
      const cornerRadius = Math.max(9, 16 * scaleS);
      const depth = Math.max(7, 12 * scaleS);
      const bevel = Math.max(1.5, 2.2 * scaleS);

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
          bevelSegments: 2,
          curveSegments: 6,
        });
        extrudeGeo.translate(0, 0, -depth * 0.5);

        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0x1a1a20,
          roughness: 0.34,
          metalness: 0.05,
          clearcoat: isMobile ? 0.55 : 0.72,
          clearcoatRoughness: 0.14,
          specularIntensity: 0.72,
          iridescence: isMobile ? 0 : 0.55,
          iridescenceIOR: 1.3,
          iridescenceThicknessRange: [250, 650],
          envMapIntensity: 1.05,
        });

        glassMat.customProgramCacheKey = () => "facet-smoked-glass-contact-v1";
        glassMat.onBeforeCompile = (shader) => {
          shader.uniforms.uCursor = cursorUniforms.uCursor;
          shader.uniforms.uCursorAlpha = cursorUniforms.uCursorAlpha;
          shader.uniforms.uGlowScale = cursorUniforms.uGlowScale;
          shader.vertexShader = shader.vertexShader
            .replace("#include <common>", `#include <common>\nvarying vec3 vWorldPos;`)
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
              `#include <emissivemap_fragment>\nfloat dCur = distance(vWorldPos.xy, uCursor.xy) / max(uGlowScale, 1.0);\nfloat curGlow = exp(-1.6 * dCur * dCur) * uCursorAlpha;\ntotalEmissiveRadiance += vec3(0.42, 0.37, 0.62) * 0.14 * curGlow;`
            );
        };

        const glassMesh = new THREE.Mesh(extrudeGeo, glassMat);

        const faceGeo = new THREE.ShapeGeometry(shape, 6);
        const posAttr = faceGeo.attributes.position as THREE.BufferAttribute;
        const uvArr = new Float32Array(posAttr.count * 2);
        for (let k = 0; k < posAttr.count; k++) {
          const lx = posAttr.getX(k);
          const ly = posAttr.getY(k);
          uvArr[k * 2] = (lx + cx) / panelW + 0.5;
          uvArr[k * 2 + 1] = (ly + cy) / panelH + 0.5;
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
          dirX * panelW * 0.55 + (idx % 2 === 0 ? -70 : 70) * scaleS,
          dirY * panelH * 0.42 - 160 * scaleS,
          (340 + ((idx * 75) % 240)) * scaleS
        );
        const rotAxis = new THREE.Vector3(
          (idx % 3) - 1 + 0.35,
          ((idx + 1) % 3) - 1 - 0.25,
          0.4 * (idx % 2 === 0 ? 1 : -1)
        ).normalize();
        const rotAmount = 1.6 + idx * 0.24;

        // Start scattered so there is NEVER a flash of the assembled card before reveal!
        group.position.set(cx + flyDir.x, cy + flyDir.y, flyDir.z);
        group.quaternion.setFromAxisAngle(rotAxis, rotAmount);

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
          driftPhase: idx * 1.4,
          flyDir,
          rotAxis,
          rotAmount,
          stagger: idx * 0.08,
        });
      });
    }

    buildScene();
    // Stagger WebGL shader pre-compilation so multiple contexts never spike GPU on mount
    const compileTimer = window.setTimeout(() => {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Ignore if context was lost
      }
    }, 1200);

    let isVisible = false;
    let targetAssemble = 0;
    let smoothAssemble = 0;

    const readContactScroll = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;
      isVisible = rect.bottom > -80 && rect.top < vh + 120;
      // Stay scattered until the card enters clearly into view (rect.top < 78% vh), then assemble smoothly to centered!
      targetAssemble = clamp((vh * 0.78 - rect.top) / (vh * 0.50), 0, 1);
    };
    window.addEventListener("scroll", readContactScroll, { passive: true });
    window.addEventListener("resize", readContactScroll);
    readContactScroll();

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
      const { contact, instagram } = btnRects;
      if (
        uv.x >= contact.uMin &&
        uv.x <= contact.uMax &&
        uv.y >= contact.vMin &&
        uv.y <= contact.vMax
      ) {
        return "contact";
      }
      if (
        uv.x >= instagram.uMin &&
        uv.x <= instagram.uMax &&
        uv.y >= instagram.vMin &&
        uv.y <= instagram.vMax
      ) {
        return "instagram";
      }
      return "none";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      pointerInside = true;
      pointerNorm.set((lx / rect.width) * 2 - 1, (ly / rect.height) * 2 - 1);
      pointerNDC.set((lx / rect.width) * 2 - 1, -(ly / rect.height) * 2 + 1);
      cursorUniforms.uCursor.value.set(lx - rect.width * 0.5, rect.height * 0.5 - ly, 0);
    };

    const onPointerLeave = () => {
      pointerInside = false;
      hoveredShard = null;
      if (hoveredBtn !== "none") {
        hoveredBtn = "none";
        redrawContent("none");
        container.style.cursor = "";
      }
    };

    const onClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const clickNDC = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(clickNDC, camera);
      const hits = raycaster.intersectObjects(
        shards.map((s) => s.faceMesh),
        false
      );
      if (hits.length > 0) {
        const hitBtn = checkButtonHit(hits[0].uv);
        if (hitBtn === "contact") {
          onOpenContactRef.current();
        } else if (hitBtn === "instagram") {
          window.open("https://www.instagram.com/douglz.code/", "_blank", "noopener,noreferrer");
        }
      }
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);
    window.addEventListener("resize", buildScene);

    let rafId = 0;
    let lastTime = performance.now();
    const qRot = new THREE.Quaternion();
    const eRot = new THREE.Euler();
    const qHover = new THREE.Quaternion();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isVisible) {
        // Slow, cinematic ~1.4s assembly right in front of the user when reaching #contato
        const assembleAlpha = 1 - Math.exp(-dt * 1.8);
        smoothAssemble += (targetAssemble - smoothAssemble) * assembleAlpha;
        if (Math.abs(targetAssemble - smoothAssemble) < 0.0005) {
          smoothAssemble = targetAssemble;
        }
        const targetTiltY = pointerInside ? pointerNorm.x * 0.09 - 0.015 : 0;
        const rawTiltX = pointerInside ? -pointerNorm.y * 0.055 + 0.01 : 0;
        const targetTiltX = Math.max(-0.02, rawTiltX);
        const tiltLerp = 1 - Math.exp(-dt / 0.26);
        tiltX += (targetTiltX - tiltX) * tiltLerp;
        tiltY += (targetTiltY - tiltY) * tiltLerp;
        slabGroup.rotation.set(tiltX, tiltY, 0);

        const bottomFactor = pointerInside ? clamp((pointerNorm.y - 0.15) / 0.85, 0, 1) : 0;
        const targetKey = 0.92 - bottomFactor * 0.35;
        keyLight.intensity += (targetKey - keyLight.intensity) * Math.min(1, dt * 8);

        cursorAlpha += ((pointerInside ? 1 : 0) - cursorAlpha) * Math.min(1, dt * 8);
        cursorUniforms.uCursorAlpha.value = cursorAlpha;

        hoveredShard = null;
        let nextBtn: HoverBtn = "none";
        if (pointerInside) {
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects(
            shards.map((s) => s.faceMesh),
            false
          );
          if (hits.length > 0) {
            const hitMesh = hits[0].object;
            hoveredShard = shards.find((s) => s.faceMesh === hitMesh) || null;
            if (hoveredShard) {
              hitLocal.copy(hits[0].point);
              hoveredShard.group.worldToLocal(hitLocal);
            }
            nextBtn = checkButtonHit(hits[0].uv);
          }
        }

        if (nextBtn !== hoveredBtn) {
          hoveredBtn = nextBtn;
          redrawContent(nextBtn);
          container.style.cursor = nextBtn !== "none" ? "pointer" : "";
        }

        const tSec = now * 0.001;
        const k = 170;
        const c = 19;

        for (const s of shards) {
          const isHovered = s === hoveredShard;
          const idleZ = Math.sin(tSec * 0.9 + s.driftPhase) * 2.5 * scaleS;
          const targetZ = isHovered ? 36 * scaleS : 0;
          const targetRx = isHovered
            ? clamp(hitLocal.y / Math.max(panelH * 0.25, 1), -1, 1) * 0.13
            : 0;
          const targetRy = isHovered
            ? clamp(-hitLocal.x / Math.max(panelW * 0.25, 1), -1, 1) * 0.13
            : 0;

          s.zVel += ((targetZ - s.zSpring) * k - s.zVel * c) * dt;
          s.zSpring += s.zVel * dt;
          s.rxVel += ((targetRx - s.rxSpring) * k - s.rxVel * c) * dt;
          s.rxSpring += s.rxVel * dt;
          s.ryVel += ((targetRy - s.rySpring) * k - s.ryVel * c) * dt;
          s.rySpring += s.ryVel * dt;

          // Reversible scroll-driven assembly (assembles scrolling down, shatters apart scrolling back up!)
          const shardStart = s.stagger * 1.6;
          const shardEnd = Math.min(1, shardStart + 0.62);
          const localT = clamp((smoothAssemble - shardStart) / (shardEnd - shardStart), 0, 1);
          const loadRem = 1 - easeOutBack(localT);

          s.group.visible = localT > 0.01;
          s.group.position.set(
            s.centroid.x + s.flyDir.x * loadRem,
            s.centroid.y + s.flyDir.y * loadRem,
            idleZ + s.zSpring + s.flyDir.z * loadRem
          );
          eRot.set(s.rxSpring, s.rySpring, 0);
          qHover.setFromEuler(eRot);
          qRot.setFromAxisAngle(s.rotAxis, s.rotAmount * loadRem);
          s.group.quaternion.copy(qRot).multiply(qHover);

          const targetIrid = isHovered ? 0.85 : 0.55;
          const targetEnv = isHovered ? 1.35 : 1.05;
          s.glassMat.iridescence += (targetIrid - s.glassMat.iridescence) * Math.min(1, dt * 10);
          s.glassMat.envMapIntensity += (targetEnv - s.glassMat.envMapIntensity) * Math.min(1, dt * 10);
        }

        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.clearTimeout(compileTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", readContactScroll);
      window.removeEventListener("resize", readContactScroll);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("resize", buildScene);
      disposeShards();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [isEn]);

  if (fallbackMode) {
    return (
      <div className="w-full max-w-[920px] mx-auto rounded-2xl border border-[rgba(244,241,234,0.14)] bg-[#141418]/80 backdrop-blur-xl p-8 md:p-12 flex flex-col gap-6">
        <span className="font-vante-mono text-[11px] uppercase tracking-[0.14em] text-[#8d8b86]">
          03 / {isEn ? "DIRECT CONTACT" : "CONTATO DIRETO"}
        </span>
        <h2 className="text-[32px] md:text-[52px] font-medium tracking-[-0.03em] leading-[1.06] text-[#f4f1ea]">
          {isEn
            ? "Let's build something remarkable together."
            : "Vamos construir algo marcante juntos."}
        </h2>
        <p className="text-[15px] md:text-[17px] text-[#8d8b86] max-w-[520px] leading-relaxed">
          {isEn
            ? "Send a direct message through the form and I will get back to you shortly."
            : "Envie uma mensagem direta pelo formulário e eu te respondo em breve."}
        </p>
        <div className="flex flex-wrap items-center gap-6 pt-2">
          <button
            type="button"
            onClick={onOpenContact}
            className="font-vante-mono text-[11.5px] uppercase tracking-[0.1em] text-[#f4f1ea] px-6 py-3.5 rounded-lg border border-[rgba(244,241,234,0.28)] bg-white/[0.04] hover:bg-white/[0.1] transition-colors cursor-pointer"
          >
            • {isEn ? "LET'S TALK" : "FALAR COMIGO"} →
          </button>
          <a
            href="https://www.instagram.com/douglz.code/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-vante-mono text-[11.5px] uppercase tracking-[0.1em] text-[#f4f1ea]/85 pb-1.5 border-b border-[rgba(244,241,234,0.28)] hover:border-[#f4f1ea] transition-colors"
          >
            INSTAGRAM ↗
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[430px] sm:h-[460px] md:h-[500px]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

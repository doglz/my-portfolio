import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useLanguage } from "@/contexts/LanguageContext";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOutBack = (t: number) => {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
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

function drawStatCanvas(
  num: string,
  label: string,
  cardW: number,
  cardH: number
): HTMLCanvasElement {
  const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1.5));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cardW * dpr);
  canvas.height = Math.round(cardH * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cardW, cardH);

  // Subtle architectural grid printed inside the smoked glass
  ctx.strokeStyle = "rgba(244, 241, 234, 0.045)";
  ctx.lineWidth = 1;
  const step = Math.max(28, Math.round(cardW / 7));
  for (let x = step; x < cardW; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, cardH);
    ctx.stroke();
  }
  for (let y = step; y < cardH; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(cardW, y);
    ctx.stroke();
  }

  const padX = Math.max(18, cardW * 0.09);
  const padY = Math.max(18, cardH * 0.18);

  // Big metric value
  const numSize = Math.min(cardW * 0.19, cardH * 0.34, 46);
  ctx.font = `500 ${numSize}px "Inter Tight", system-ui, sans-serif`;
  ctx.textBaseline = "top";
  const grad = ctx.createLinearGradient(0, padY, 0, padY + numSize * 1.1);
  grad.addColorStop(0, "#f4f1ea");
  grad.addColorStop(1, "#b4b2ad");
  ctx.fillStyle = grad;
  ctx.fillText(num, padX, padY);

  // Mono uppercase label (word-wrapped if needed on narrow phones)
  const labelSize = Math.max(10, Math.min(cardW * 0.055, 12.5));
  ctx.font = `400 ${labelSize}px "IBM Plex Mono", monospace`;
  ctx.fillStyle = "rgba(244, 241, 234, 0.56)";

  const maxW = cardW - padX * 2;
  const words = label.toUpperCase().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW) {
      if (cur) lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const labelTop = padY + numSize + Math.max(10, cardH * 0.09);
  lines.slice(0, 2).forEach((l, i) => {
    ctx.fillText(l, padX, labelTop + i * (labelSize * 1.45));
  });

  return canvas;
}

export const FacetGlassStats = () => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  const statsList = isEn
    ? [
        { num: "+03", label: "YEARS OF EXPERIENCE" },
        { num: "REACT", label: "TYPESCRIPT & WEBGL" },
        { num: "100%", label: "RESPONSIVE & FAST" },
        { num: "UI/UX", label: "DESIGN & CONVERSION" },
      ]
    : [
        { num: "+03", label: "ANOS DE EXPERIÊNCIA" },
        { num: "REACT", label: "TYPESCRIPT & WEBGL" },
        { num: "100%", label: "RESPONSIVO E VELOZ" },
        { num: "UI/UX", label: "DESIGN E CONVERSÃO" },
      ];

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const stats = isEn
      ? [
          { num: "+03", label: "Years of experience" },
          { num: "REACT", label: "TypeScript & WebGL" },
          { num: "100%", label: "Responsive & fast" },
          { num: "UI/UX", label: "Design & conversion" },
        ]
      : [
          { num: "+03", label: "Anos de experiência" },
          { num: "REACT", label: "TypeScript & WebGL" },
          { num: "100%", label: "Responsivo e veloz" },
          { num: "UI/UX", label: "Design e conversão" },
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
        setFallbackMode(true);
        return;
      }
    }

    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 10, 5000);

    // Exact same Facet smoked-glass studio lighting as Hero & Contact!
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

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const cursorUniforms = {
      uCursor: { value: new THREE.Vector3(0, 0, 0) },
      uCursorAlpha: { value: 0 },
      uGlowScale: { value: 220 },
    };

    interface ShardObj {
      group: THREE.Group;
      glassMesh: THREE.Mesh;
      faceMesh: THREE.Mesh;
      glassMat: THREE.MeshPhysicalMaterial;
      basePos: THREE.Vector2;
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
    let cardTextures: THREE.CanvasTexture[] = [];
    let cardW = 300;
    let cardH = 150;

    function disposeAll() {
      for (const s of shards) {
        s.glassMesh.geometry.dispose();
        s.faceMesh.geometry.dispose();
        s.glassMat.dispose();
        (s.faceMesh.material as THREE.Material).dispose();
        rootGroup.remove(s.group);
      }
      shards = [];
      for (const tex of cardTextures) {
        tex.dispose();
      }
      cardTextures = [];
    }

    function buildScene() {
      disposeAll();

      const rect = container.getBoundingClientRect();
      const W = Math.max(300, rect.width);
      const H = Math.max(180, rect.height);
      const isMobile = window.innerWidth < 768;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2));
      renderer.setSize(W, H, false);

      camera.aspect = W / H;
      const fovRad = (camera.fov * Math.PI) / 180;
      const camZ = H / (2 * Math.tan(fovRad / 2));
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      const cols = isMobile ? 2 : 4;
      const rows = isMobile ? 2 : 1;
      const outerGap = isMobile ? 14 : 20;
      const padX = isMobile ? 18 : 30;
      const padY = isMobile ? 16 : 22;
      cardW = (W - padX * 2 - outerGap * (cols - 1)) / cols;
      cardH = (H - padY * 2 - outerGap * (rows - 1)) / rows;
      cursorUniforms.uGlowScale.value = Math.max(150, cardW * 0.85);

      const cornerRadius = isMobile ? 12 : 16;
      const depth = isMobile ? 9 : 11;
      const bevel = isMobile ? 1.8 : 2.2;
      const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      // Each of the 4 stat cards is 1 whole 3D smoked-glass shard (4 glass pieces total)
      stats.forEach((stat, cardIdx) => {
        const col = cardIdx % cols;
        const row = Math.floor(cardIdx / cols);
        const cardCenterX =
          -W * 0.5 + padX + cardW * 0.5 + col * (cardW + outerGap);
        const cardCenterY =
          H * 0.5 - padY - cardH * 0.5 - row * (cardH + outerGap);

        const texCanvas = drawStatCanvas(stat.num, stat.label, cardW, cardH);
        const tex = new THREE.CanvasTexture(texCanvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
        cardTextures.push(tex);

        const localPts: Pt[] = [
          [-cardW * 0.5, cardH * 0.5],
          [cardW * 0.5, cardH * 0.5],
          [cardW * 0.5, -cardH * 0.5],
          [-cardW * 0.5, -cardH * 0.5],
        ];
        const shape = roundedShape(localPts, cornerRadius);

        const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: isMobile ? 1 : 2,
          curveSegments: isMobile ? 4 : 6,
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

        glassMat.customProgramCacheKey = () => "facet-smoked-glass-stats-v1";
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
              `#include <emissivemap_fragment>\nfloat dCur = distance(vWorldPos.xy, uCursor.xy) / max(uGlowScale, 1.0);\nfloat curGlow = exp(-1.6 * dCur * dCur) * uCursorAlpha;\ntotalEmissiveRadiance += vec3(0.42, 0.37, 0.62) * 0.16 * curGlow;`
            );
        };

        const glassMesh = new THREE.Mesh(extrudeGeo, glassMat);

        const faceGeo = new THREE.ShapeGeometry(shape, isMobile ? 4 : 6);
        const posAttr = faceGeo.attributes.position as THREE.BufferAttribute;
        const uvArr = new Float32Array(posAttr.count * 2);
        for (let k = 0; k < posAttr.count; k++) {
          const lx = posAttr.getX(k);
          const ly = posAttr.getY(k);
          uvArr[k * 2] = lx / cardW + 0.5;
          uvArr[k * 2 + 1] = ly / cardH + 0.5;
        }
        faceGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

        const faceMat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
        });
        const faceMesh = new THREE.Mesh(faceGeo, faceMat);
        faceMesh.position.z = depth * 0.5 + bevel + 0.6;

        const spreadX = (col - (cols - 1) / 2) * (cardW * 0.72 + 95);
        const flyDir = new THREE.Vector3(
          spreadX + (cardIdx % 2 === 0 ? -65 : 65),
          (cardIdx % 2 === 0 ? -1 : 1) * (cardH * 0.65 + 75) - 90,
          340 + (cardIdx % 2) * 130
        );
        const rotAxis = new THREE.Vector3(
          cardIdx % 2 === 0 ? 0.65 : -0.55,
          col < cols / 2 ? 0.72 : -0.72,
          cardIdx % 2 === 0 ? -0.35 : 0.35
        ).normalize();
        const rotAmount = 1.65 + (cardIdx % 2) * 0.35;

        const group = new THREE.Group();
        // Start scattered & hidden until user scrolls into #sobre
        group.position.set(cardCenterX + flyDir.x, cardCenterY + flyDir.y, flyDir.z);
        group.quaternion.setFromAxisAngle(rotAxis, rotAmount);
        group.visible = false;
        group.add(glassMesh);
        group.add(faceMesh);
        rootGroup.add(group);

        shards.push({
          group,
          glassMesh,
          faceMesh,
          glassMat,
          basePos: new THREE.Vector2(cardCenterX, cardCenterY),
          zSpring: 0,
          zVel: 0,
          rxSpring: 0,
          rySpring: 0,
          rxVel: 0,
          ryVel: 0,
          driftPhase: cardIdx * 1.25,
          flyDir,
          rotAxis,
          rotAmount,
          stagger: cardIdx * 0.14,
        });
      });
    }

    buildScene();
    // Stagger WebGL shader pre-compilation so multiple contexts never spike GPU on mount
    const compileTimer = window.setTimeout(() => {
      try {
        const prevVis = shards.map((s) => s.group.visible);
        for (const s of shards) s.group.visible = true;
        renderer.compile(scene, camera);
        shards.forEach((s, i) => {
          s.group.visible = prevVis[i];
        });
      } catch {
        // Ignore if context was lost
      }
    }, 400);

    let isVisible = false;
    let targetAssemble = 0;
    let smoothAssemble = 0;

    const readStatsScroll = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;
      isVisible = rect.bottom > -80 && rect.top < vh + 120;
      // Assemble fully as soon as #sobre is framed in view (rect.top <= 72% of vh), and reverse when scrolling back up!
      targetAssemble = clamp((vh * 1.02 - rect.top) / (vh * 0.30), 0, 1);
    };
    window.addEventListener("scroll", readStatsScroll, { passive: true });
    window.addEventListener("resize", readStatsScroll);
    readStatsScroll();

    const pointerNDC = new THREE.Vector2(99, 99);
    let pointerInside = false;
    let cursorAlpha = 0;
    const raycaster = new THREE.Raycaster();
    let hoveredShard: ShardObj | null = null;
    const hitLocal = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      pointerInside = true;
      pointerNDC.set((lx / rect.width) * 2 - 1, -(ly / rect.height) * 2 + 1);
      cursorUniforms.uCursor.value.set(lx - rect.width * 0.5, rect.height * 0.5 - ly, 0);
    };

    const onPointerLeave = () => {
      pointerInside = false;
      hoveredShard = null;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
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
        // Unhurried, cinematic arrival as the 4 glass pieces glide in and settle
        const assembleAlpha = 1 - Math.exp(-dt * 2.6);
        smoothAssemble += (targetAssemble - smoothAssemble) * assembleAlpha;
        if (Math.abs(targetAssemble - smoothAssemble) < 0.0005) {
          smoothAssemble = targetAssemble;
        }

        cursorAlpha += ((pointerInside ? 1 : 0) - cursorAlpha) * Math.min(1, dt * 8);
        cursorUniforms.uCursorAlpha.value = cursorAlpha;

        hoveredShard = null;
        if (pointerInside && smoothAssemble > 0.78) {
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
          }
        }

        const tSec = now * 0.001;
        const k = 175;
        const c = 19;

        for (const s of shards) {
          const isHovered = s === hoveredShard;
          const idleZ = Math.sin(tSec * 0.9 + s.driftPhase) * 2.0;

          const targetZ = isHovered ? 24 : 0;
          const targetRx = isHovered
            ? clamp(hitLocal.y / Math.max(cardH * 0.4, 1), -1, 1) * 0.14
            : 0;
          const targetRy = isHovered
            ? clamp(-hitLocal.x / Math.max(cardW * 0.4, 1), -1, 1) * 0.14
            : 0;

          s.zVel += ((targetZ - s.zSpring) * k - s.zVel * c) * dt;
          s.zSpring += s.zVel * dt;
          s.rxVel += ((targetRx - s.rxSpring) * k - s.rxVel * c) * dt;
          s.rxSpring += s.rxVel * dt;
          s.ryVel += ((targetRy - s.rySpring) * k - s.ryVel * c) * dt;
          s.rySpring += s.ryVel * dt;

          const shardStart = s.stagger;
          const shardEnd = Math.min(1, shardStart + 0.58);
          const localT = clamp((smoothAssemble - shardStart) / (shardEnd - shardStart), 0, 1);
          const loadRem = 1 - easeOutBack(localT);

          s.group.visible = localT > 0.02;
          s.group.position.set(
            s.basePos.x + s.flyDir.x * loadRem,
            s.basePos.y + s.flyDir.y * loadRem,
            idleZ + s.zSpring + s.flyDir.z * loadRem
          );
          eRot.set(s.rxSpring, s.rySpring, 0);
          qHover.setFromEuler(eRot);
          qRot.setFromAxisAngle(s.rotAxis, s.rotAmount * loadRem);
          s.group.quaternion.copy(qRot).multiply(qHover);

          const targetEnv = isHovered ? 1.45 : 1.05;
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
      window.removeEventListener("scroll", readStatsScroll);
      window.removeEventListener("resize", readStatsScroll);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", buildScene);
      disposeAll();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [isEn]);

  if (fallbackMode) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-5 w-full">
        {statsList.map((stat) => (
          <div
            key={stat.num}
            className="rounded-2xl border border-[rgba(244,241,234,0.14)] bg-[#141418]/80 backdrop-blur-md p-5 md:p-6 flex flex-col justify-between min-h-[124px] md:min-h-[146px]"
          >
            <div className="text-[32px] md:text-[40px] font-medium tracking-[-0.03em] text-[#f4f1ea] leading-none">
              {stat.num}
            </div>
            <div className="font-vante-mono text-[10px] md:text-[10.5px] uppercase tracking-[0.12em] text-[#8d8b86] mt-4">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[270px] sm:h-[290px] md:h-[175px]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

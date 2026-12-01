import { useEffect, useRef } from "react";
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
  title: string;
  src: string;
  url: string;
}

const WORK: RibbonWorkItem[] = [
  { title: "Cardappi", src: projectCardappi, url: "https://cardappi.com.br" },
  { title: "Ficha Vital", src: projectFichaVital, url: "https://fichavital.com.br" },
  { title: "Eternizze", src: projectEternizze, url: "https://eternizze.me" },
  { title: "Nowas", src: projectNowas, url: "https://nowas-lp.vercel.app/" },
  { title: "Baze Academy", src: projectBazeAcademy, url: "https://bazeacademy.com.br/barrasj/" },
  { title: "Robux Station", src: projectRobuxStation, url: "https://robuxstationdc.com/" },
  { title: "Shard Services", src: projectShardServices, url: "#projetos" },
];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

export const VanteHero = ({ onOpenContact }: { onOpenContact: () => void }) => {
  const { language } = useLanguage();
  const isEn = language === "en";

  const scrollProgressRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!canvas || !track || !stage) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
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
        const depth = cs > 0 ? 6.2 + 17.8 * cs ** 0.9 : 6.2 + 2.6 * cs;
        const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
        pts.push(
          new THREE.Vector3(
            edge * Math.sin(ph) * depth * 0.561,
            0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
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

    const CARD_W = 2.1;
    const CARD_H = 1.32;
    const GAP = 0.03;
    const STEP = CARD_W + GAP;
    const NX = 24;
    const NY = 3;

    const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
    const fs = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.12),a);
}`;

    interface GridRect {
      x: number;
      y: number;
      w: number;
      h: number;
      vw: number;
      vh: number;
      c: number;
      r: number;
    }

    interface CardObj {
      i: number;
      title: string;
      url: string;
      tex: THREE.Texture;
      geo: THREE.PlaneGeometry;
      mat: THREE.ShaderMaterial;
      mesh: THREE.Mesh;
      rect: GridRect | null;
    }

    const loader = new THREE.TextureLoader();
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const cards: CardObj[] = WORK.map((item, i) => {
      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const placeholderTex = new THREE.DataTexture(new Uint8Array([19, 19, 21, 255]), 1, 1);
      placeholderTex.needsUpdate = true;

      const mat = new THREE.ShaderMaterial({
        vertexShader: vs,
        fragmentShader: fs,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: placeholderTex },
          cover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: CARD_W / CARD_H },
          ready: { value: 0 },
          radius: { value: 0.018 },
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
        rect: null,
      };

      loader.load(item.src, (loadedTex) => {
        loadedTex.colorSpace = THREE.NoColorSpace;
        loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        loadedTex.anisotropy = maxAnisotropy;
        loadedTex.needsUpdate = true;

        const img = loadedTex.image as HTMLImageElement | undefined;
        if (img && img.width && img.height) {
          const ia = img.width / img.height;
          const ca = CARD_W / CARD_H;
          mat.uniforms.cover.value.set(ia > ca ? ca / ia : 1, ia > ca ? 1 : ia / ca);
        }

        placeholderTex.dispose();
        cardObj.tex = loadedTex;
        mat.uniforms.map.value = loadedTex;
        mat.uniforms.ready.value = 1;
      });

      return cardObj;
    });

    // Layout
    const GZ = 8;
    let W = 1;
    let H = 1;
    let asp = 1;
    let cols = 3;
    let rows = 2;
    let tanH = 0.3153;

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      tanH = Math.tan((camera.fov * Math.PI) / 360);
      cols = asp < 0.9 ? 2 : 3;
      rows = asp < 0.9 ? 3 : 2;
    }

    window.addEventListener("resize", resize);
    resize();
    buildPath();

    function grid(i: number): GridRect {
      const vh = 2 * GZ * tanH;
      const vw = vh * asp;
      const gw = vw * (cols === 3 ? 0.74 : 0.88);
      const gap = gw * 0.017;
      const cw = (gw - gap * (cols - 1)) / cols;
      const ch = cw / (CARD_W / CARD_H);
      const gh = ch * rows + gap * 1.6 * (rows - 1);
      const c = i % cols;
      const r = Math.floor(i / cols);
      return {
        x: -gw / 2 + cw / 2 + c * (cw + gap),
        y: gh / 2 - ch / 2 - r * (ch + gap * 1.6),
        w: cw,
        h: ch,
        vw,
        vh,
        c,
        r,
      };
    }

    // Scroll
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

    function poseGrid(c: CardObj, q: number) {
      const g = grid(c.i);
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const dx = (g.c - (cols - 1) / 2) * 1.2;
      const dy = g.r < rows / 2 ? 1 : -1;
      const ox = dx * g.vw * 0.62 * (1 - q);
      const oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q);
      const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
      const cs = Math.cos(tilt);
      const sn = Math.sin(tilt);
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const x = (ix / NX - 0.5) * g.w;
          const y = (0.5 - iy / NY) * g.h;
          pos.setXYZ(
            k,
            g.x + ox + x * cs - y * sn,
            g.y + oy + x * sn + y * cs,
            -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI)
          );
        }
      }
      pos.needsUpdate = true;
      c.rect = g;
    }

    // Coordinated timeline: glass shatter (0.01..0.16) -> ribbon (0.12..0.62) -> grid -> disperse (0.82..0.98)
    const RIB_A = 0.12;
    const RIB_B = 0.62;
    const EXIT_START = 0.82;
    const EXIT_END = 0.98;

    function renderFrame() {
      const pp = p;
      scrollProgressRef.current = pp;

      const headlineIn = ease(span(pp, 0.08, 0.16));
      const headlineOut = 1 - ease(span(pp, 0.50, 0.60));
      const headlineAlpha = headlineIn * headlineOut;
      const rise = 1 - out(span(pp, 0.06, 0.16));
      const run = mix(-50, 76, span(pp, 0.06, 0.60));

      if (l1Ref.current) {
        l1Ref.current.style.opacity = String(headlineAlpha);
        l1Ref.current.style.transform = `translate3d(${run}vw,${rise * 24}vh,0)`;
      }
      if (l2Ref.current) {
        l2Ref.current.style.opacity = String(headlineAlpha);
        l2Ref.current.style.transform = `translate3d(${-run}vw,${rise * 24}vh,0)`;
      }

      if (ruleRef.current) {
        const ruleIn = ease(span(pp, 0.68, 0.78));
        const ruleOut = 1 - ease(span(pp, EXIT_START, EXIT_START + 0.08));
        ruleRef.current.style.transform = `scaleX(${ruleIn * ruleOut})`;
        ruleRef.current.style.top = "50%";
      }

      // Skip ribbon GPU render while Facet glass intro is fully intact at p = 0
      if (pp < 0.08) {
        for (const c of cards) {
          c.mesh.visible = false;
          c.rect = null;
        }
        renderer.clear();
        return;
      }

      const pr = span(pp, RIB_A, RIB_B);
      const head = mix(0, PATH_L + cards.length * STEP, pr);
      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        if (s < end) {
          c.mesh.visible = s > CARD_W;
          c.rect = null;
          if (c.mesh.visible) poseRibbon(c, head);
        } else if (c.i < cols * rows) {
          const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
          const enterQ = out(span(pp, st, st + 0.10));
          const exitDelay = (cols * rows - 1 - c.i) * 0.01;
          const exitT = span(pp, EXIT_START + exitDelay, EXIT_END);
          const exitQ = 1 - ease(exitT);
          const q = enterQ * exitQ;
          c.mesh.visible = q > 0.002;
          if (c.mesh.visible) {
            poseGrid(c, q);
          } else {
            c.rect = null;
          }
        } else {
          c.mesh.visible = false;
          c.rect = null;
        }
      }

      renderer.render(scene, camera);
    }

    const findHit = (clientX: number, clientY: number): CardObj | null => {
      if (p <= 0.72 || p >= EXIT_START) return null;
      const nx = clientX / W - 0.5;
      const ny = 0.5 - clientY / H;
      for (const c of cards) {
        const g = c.rect;
        if (!g) continue;
        const x = nx * g.vw;
        const y = ny * g.vh;
        if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
          return c;
        }
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nameEl = nameRef.current;
      if (!nameEl) return;
      const hit = findHit(e.clientX, e.clientY);
      stage.style.cursor = hit ? "pointer" : "";
      nameEl.style.opacity = hit ? "1" : "0";
      if (hit) {
        nameEl.textContent = `${hit.title} ↗`;
        nameEl.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`;
      }
    };

    const handleClick = (e: MouseEvent) => {
      const hit = findHit(e.clientX, e.clientY);
      if (hit && hit.url) {
        if (hit.url.startsWith("#")) {
          document.querySelector(hit.url)?.scrollIntoView({ behavior: "smooth" });
        } else {
          window.open(hit.url, "_blank", "noopener,noreferrer");
        }
      }
    };

    stage.addEventListener("pointermove", handlePointerMove);
    stage.addEventListener("click", handleClick);

    let rafId = 0;
    const loop = () => {
      if (isHeroVisible) {
        p += (target - p) * 0.14;
        if (Math.abs(target - p) < 0.00005) p = target;
        renderFrame();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", readScroll);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("click", handleClick);
      for (const c of cards) {
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      }
      renderer.dispose();
    };
  }, []);

  const scrollToRibbon = () => {
    window.scrollTo({ top: window.innerHeight * 0.85, behavior: "smooth" });
  };

  return (
    <div id="track" ref={trackRef} className="relative h-[350vh]">
      <section
        ref={stageRef}
        className="sticky top-0 h-screen h-[100svh] overflow-hidden bg-[#050507] select-none"
      >
        {/* Facet Smoked-Glass Shards Intro — shatters on scroll! */}
        <FacetGlassIntro
          scrollProgressRef={scrollProgressRef}
          onOpenContact={onOpenContact}
          onScrollToProjects={scrollToRibbon}
        />

        {/* Two-part opposite-sliding headline (appears right as glass shatters) */}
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
              {isEn ? "CRAFT IN" : "DESIGN EM"}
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
              {isEn ? "MOTION" : "MOVIMENTO"}
            </span>
          </div>
        </div>

        {/* Horizontal divider between settled grid rows */}
        <div
          ref={ruleRef}
          className="pointer-events-none absolute left-[3.5vw] right-[3.5vw] top-1/2 h-px bg-[rgba(244,241,234,0.14)] origin-left"
          style={{ transform: "scaleX(0)" }}
        />

        {/* 3D Project Ribbon WebGL Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block pointer-events-none z-10"
        />

        {/* Cursor hover pill for settled 3x2 grid */}
        <div
          ref={nameRef}
          className="fixed left-0 top-0 px-[11px] py-[6px] bg-[#f4f1ea] text-[#0a0a0b] rounded-full text-[11.5px] font-semibold tracking-[0.04em] pointer-events-none opacity-0 transition-opacity duration-150 whitespace-nowrap z-40"
        />
      </section>
    </div>
  );
};

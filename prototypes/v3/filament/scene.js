// Filament scene: the DSA roadmap as a constellation. Nodes are glowing
// cores with additive halos; prerequisite links are tubes whose shader
// carries a light pulse from one chapter to the next.
import * as THREE from "three";
import { chapters, prerequisites, bfsLevels } from "../shared/roadmap.mjs";

export const BG = 0x0b0a09;
const WARM = new THREE.Color(0xffb45e);
const HOT = new THREE.Color(0xfff1d6);

// Roadmap depth from Arrays, following prerequisites forwards only.
function depths() {
  const depth = new Map([["arrays", 0]]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const [a, b] of prerequisites) {
      const next = (depth.get(a) ?? -1) + 1;
      if (depth.has(a) && next > (depth.get(b) ?? -1)) {
        depth.set(b, next);
        changed = true;
      }
    }
  }
  return depth;
}

function random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function layoutGraph(vertical) {
  const depth = depths();
  const byDepth = new Map();
  for (const c of chapters) {
    const d = depth.get(c.id);
    if (!byDepth.has(d)) byDepth.set(d, []);
    byDepth.get(d).push(c.id);
  }
  const maxDepth = Math.max(...depth.values());
  const rand = random(11);
  const positions = new Map();
  for (const [d, ids] of byDepth) {
    ids.forEach((id, i) => {
      const along = (d - maxDepth / 2) * 2.1 + (rand() - 0.5) * 0.4;
      const a = (i - (ids.length - 1) / 2) * 1.9 + (rand() - 0.5) * 0.5;
      const b = Math.sin(i * 2.1 + d * 1.3) * 1.6;
      positions.set(
        id,
        vertical
          ? new THREE.Vector3(a, -along, b)
          : new THREE.Vector3(along, a, b),
      );
    });
  }
  return positions;
}

function haloTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.12, "rgba(255,255,255,0.55)");
  g.addColorStop(0.4, "rgba(255,255,255,0.12)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const edgeVertex = /* glsl */ `
  uniform float uFogNear;
  uniform float uFogFar;
  varying float vT;
  varying float vFog;
  void main() {
    vT = uv.x;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const edgeFragment = /* glsl */ `
  uniform float uTime;
  uniform float uStart;
  uniform float uDir;
  uniform float uSpeed;
  uniform float uBase;
  uniform vec3 uWarm;
  uniform vec3 uHot;
  varying float vT;
  varying float vFog;
  void main() {
    float t = uDir > 0.0 ? vT : 1.0 - vT;
    float head = uStart < 0.0 ? -1.0 : (uTime - uStart) * uSpeed;
    float lit = step(t, head) * 0.55;
    float pulse = exp(-pow((t - head) * 9.0, 2.0)) * step(0.0, head) * step(head, 1.15);
    float a = uBase + lit + pulse * 1.6;
    vec3 col = mix(uWarm, uHot, clamp(pulse, 0.0, 1.0));
    gl_FragColor = vec4(col * a * (1.0 - vFog * 0.75), 1.0);
  }
`;

export function createFilament(
  canvas,
  { vertical = false, maxDpr = 1.75, dust = 700 } = {},
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
  renderer.setClearColor(BG, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(BG, 0.035);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const graph = new THREE.Group();
  scene.add(graph);

  const positions = layoutGraph(vertical);
  const center = new THREE.Vector3();
  for (const p of positions.values()) center.add(p);
  center.divideScalar(positions.size);
  const ids = chapters.map((c) => c.id);
  const halo = haloTexture();

  const nodes = chapters.map((c) => {
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.055, 3),
      new THREE.MeshBasicMaterial({ color: WARM.clone(), fog: true }),
    );
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: halo,
        color: WARM.clone(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: true,
      }),
    );
    const group = new THREE.Group();
    group.add(glow, core);
    group.position.copy(positions.get(c.id));
    graph.add(group);
    return {
      id: c.id,
      chapter: c,
      group,
      core,
      glow,
      energy: 0.3,
      target: 0.3,
      flash: 0,
      level: null,
    };
  });

  const timeUniform = { value: 0 };
  const fogNear = { value: 8 };
  const fogFar = { value: 30 };
  const edges = prerequisites.map(([a, b]) => {
    const pa = positions.get(a);
    const pb = positions.get(b);
    const mid = pa.clone().add(pb).multiplyScalar(0.5);
    const bulge = new THREE.Vector3()
      .subVectors(pb, pa)
      .cross(new THREE.Vector3(0, 0, 1))
      .normalize();
    mid.addScaledVector(bulge, 0.35);
    const curve = new THREE.QuadraticBezierCurve3(pa, mid, pb);
    const material = new THREE.ShaderMaterial({
      vertexShader: edgeVertex,
      fragmentShader: edgeFragment,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: {
        uTime: timeUniform,
        uFogNear: fogNear,
        uFogFar: fogFar,
        uStart: { value: -1 },
        uDir: { value: 1 },
        uSpeed: { value: 1.6 },
        uBase: { value: 0.16 },
        uWarm: { value: WARM },
        uHot: { value: HOT },
      },
    });
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.016, 6, false),
      material,
    );
    graph.add(mesh);
    return { a, b, mesh, material };
  });

  let dustPoints = null;
  if (dust) {
    const rand = random(3);
    const arr = new Float32Array(dust * 3);
    for (let i = 0; i < dust; i++) {
      arr[i * 3] = (rand() - 0.5) * 40;
      arr[i * 3 + 1] = (rand() - 0.5) * 24;
      arr[i * 3 + 2] = (rand() - 0.5) * 30;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    dustPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.05,
        color: 0xffc98a,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: true,
      }),
    );
    scene.add(dustPoints);
  }

  // Breadth-first search from a chapter: each level lights `stagger` seconds
  // after the last, and every link carries its pulse outwards.
  function runBfs(startId, now, { stagger = 0.55, instant = false } = {}) {
    const level = bfsLevels(startId);
    for (const n of nodes) {
      n.level = level.get(n.id);
      n.litAt = instant
        ? now - 100
        : now + (n.level ? (n.level - 0.1) * stagger : 0);
    }
    for (const e of edges) {
      const la = level.get(e.a);
      const lb = level.get(e.b);
      const from = la <= lb ? la : lb;
      if (Math.abs(la - lb) !== 1) {
        e.material.uniforms.uStart.value = instant
          ? now - 100
          : now + (from + 1) * stagger;
        e.material.uniforms.uDir.value = 1;
        continue;
      }
      e.material.uniforms.uDir.value = la < lb ? 1 : -1;
      e.material.uniforms.uStart.value = instant
        ? now - 100
        : now + from * stagger + stagger * 0.1;
      e.material.uniforms.uSpeed.value = 1 / (stagger * 0.75);
    }
    return Math.max(...level.values());
  }

  // Scroll-scrubbed variant: `progress` levels are lit (fractional allowed).
  function scrubBfs(startId, progress) {
    const level = bfsLevels(startId);
    const stagger = 1;
    for (const n of nodes) {
      n.level = level.get(n.id);
      n.litAt = n.level ? (n.level - 0.1) * stagger : 0;
    }
    for (const e of edges) {
      const la = level.get(e.a);
      const lb = level.get(e.b);
      e.material.uniforms.uDir.value = la <= lb ? 1 : -1;
      e.material.uniforms.uStart.value =
        Math.abs(la - lb) === 1
          ? Math.min(la, lb) * stagger + 0.1
          : (la + 1) * stagger;
      e.material.uniforms.uSpeed.value = 1 / 0.75;
    }
    timeUniform.value = progress;
    return progress;
  }

  function clearBfs() {
    for (const n of nodes) {
      n.level = null;
      n.litAt = Infinity;
    }
    for (const e of edges) e.material.uniforms.uStart.value = -1;
  }
  clearBfs();

  function updateNodes(now, hoveredId, dt) {
    for (const n of nodes) {
      const lit = now >= n.litAt;
      if (lit && !n.wasLit) n.flash = 1;
      n.wasLit = lit;
      n.target = n.id === hoveredId ? 1.2 : lit ? 0.95 : 0.32;
      n.energy += (n.target - n.energy) * Math.min(1, dt * 8);
      n.flash = Math.max(0, n.flash - dt * 1.6);
      const e = n.energy + n.flash * 0.9;
      n.glow.scale.setScalar(0.45 + e * 1.6);
      n.glow.material.opacity = 0.25 + e * 0.75;
      n.glow.material.color.copy(WARM).lerp(HOT, Math.min(1, n.flash * 0.8));
      n.core.material.color.copy(WARM).lerp(HOT, Math.min(1, 0.3 + e * 0.8));
      n.core.scale.setScalar(0.7 + e * 0.6);
    }
  }

  // Fog scales with how far the camera sits, so depth reads the same
  // whether the whole map or one chapter is in view.
  function setViewDistance(d) {
    scene.fog.density = 0.6 / d;
    fogNear.value = d - 6;
    fogFar.value = d + 16;
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return { w, h };
  }

  return {
    THREE,
    renderer,
    scene,
    camera,
    graph,
    center,
    nodes,
    edges,
    ids,
    dust: dustPoints,
    time: timeUniform,
    runBfs,
    scrubBfs,
    clearBfs,
    updateNodes,
    setViewDistance,
    resize,
    render: () => renderer.render(scene, camera),
  };
}

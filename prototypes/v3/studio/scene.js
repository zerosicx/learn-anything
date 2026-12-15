// Studio scene: porcelain blocks under soft studio light. Shared by the
// landing (full story) and the chapter hero (one small array).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const PORCELAIN = 0xf2f1ee;
export const ACCENT = 0xff5a1f;

function contactShadowTexture() {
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
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.35, "rgba(0,0,0,0.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

// Contact shadows are soft decals under each block rather than a shadow
// map: they cost one transparent quad each, which keeps phones at 60fps.
export function createStudio(canvas, { maxDpr = 1.75 } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-6, 12, 8);
  scene.add(key);

  const shadowTexture = contactShadowTexture();
  const shadowGeometry = new THREE.PlaneGeometry(1, 1);
  const shadows = [];
  let shadowStrength = 0.32;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);

  const geometry = new RoundedBoxGeometry(1, 1, 1, 4, 0.14);
  const porcelain = new THREE.MeshPhysicalMaterial({
    color: PORCELAIN,
    roughness: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.18,
    sheen: 0.4,
    sheenRoughness: 0.6,
  });
  const accent = porcelain.clone();
  accent.color.set(ACCENT);
  accent.sheen = 0;

  const labelGeometry = new THREE.PlaneGeometry(0.72, 0.72);

  function makeBlock({ isAccent = false } = {}) {
    const mesh = new THREE.Mesh(geometry, isAccent ? accent : porcelain);
    const label = makeLabel(isAccent ? "#ffffff" : "#1b1d21");
    label.mesh.position.z = 0.501;
    mesh.add(label.mesh);
    const shadow = new THREE.Mesh(
      shadowGeometry,
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        color: 0x000000,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.renderOrder = -1;
    scene.add(mesh, shadow);
    shadows.push({ shadow, mesh });
    return { mesh, label };
  }

  // Shadows spread and fade as a block rises off the floor.
  function updateShadows() {
    for (const { shadow, mesh } of shadows) {
      const height = Math.max(0, mesh.position.y - 0.5);
      shadow.position.set(
        mesh.position.x + 0.12,
        0.002,
        mesh.position.z + 0.08,
      );
      shadow.scale.setScalar(1.9 + height * 0.45);
      shadow.material.opacity = shadowStrength / (1 + height * 0.7);
    }
  }

  function makeLabel(color, geometry = labelGeometry) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    let current = null;
    return {
      mesh,
      set(text) {
        if (text === current) return;
        current = text;
        ctx.clearRect(0, 0, size, size);
        ctx.fillStyle = color;
        ctx.font = '600 52px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, size / 2, size / 2 + 2);
        texture.needsUpdate = true;
      },
    };
  }

  function setDark(dark) {
    shadowStrength = dark ? 0.7 : 0.32;
    scene.environmentIntensity = dark ? 0.7 : 0.85;
    key.intensity = dark ? 1.9 : 1.6;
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
    key,
    makeBlock,
    makeLabel,
    porcelain,
    setDark,
    resize,
    render: () => {
      updateShadows();
      renderer.render(scene, camera);
    },
  };
}

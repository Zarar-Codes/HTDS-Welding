import * as THREE from 'three';

export type MetalFinishId =
  | 'corten'
  | 'anthracite'
  | 'stainless'
  | 'galvanised'
  | 'millsteel';

export interface MetalFinishPreset {
  id: MetalFinishId;
  label: string;
  swatch: string;
  note: string;
  createMaterial: (maxAnisotropy: number) => THREE.MeshPhysicalMaterial;
}

function createNoiseCanvas(
  size: number,
  painter: (ctx: CanvasRenderingContext2D, size: number) => void
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    painter(ctx, size);
  }
  return canvas;
}

// Deterministic pseudo-random generator for consistent textures
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 2,
  repeatY = 2
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildCortenMaps(maxAnisotropy: number) {
  const rand = mulberry32(4211);
  const albedoCanvas = createNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#7E3F1E';
    ctx.fillRect(0, 0, s, s);
    // Warm Corten streaks and oxidised mottling
    for (let i = 0; i < 420; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const r = 10 + rand() * 55;
      const tone = rand();
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      if (tone < 0.35) {
        grad.addColorStop(0, 'rgba(176, 94, 42, 0.38)');
        grad.addColorStop(1, 'rgba(176, 94, 42, 0)');
      } else if (tone < 0.7) {
        grad.addColorStop(0, 'rgba(84, 38, 18, 0.42)');
        grad.addColorStop(1, 'rgba(84, 38, 18, 0)');
      } else {
        grad.addColorStop(0, 'rgba(203, 146, 87, 0.25)');
        grad.addColorStop(1, 'rgba(203, 146, 87, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fine vertical weather drip lines
    for (let i = 0; i < 160; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const h = 30 + rand() * 140;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(65, 28, 14, 0.16)' : 'rgba(195, 118, 56, 0.12)';
      ctx.fillRect(x, y, 1 + rand() * 2.5, h);
    }
  });

  const bumpCanvas = createNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6500; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const v = Math.floor(80 + rand() * 115);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 3);
    }
  });

  return {
    map: finalizeTexture(albedoCanvas, true, maxAnisotropy, 2, 2),
    bumpMap: finalizeTexture(bumpCanvas, false, maxAnisotropy, 2, 2),
  };
}

function buildBrushedMaps(maxAnisotropy: number, baseHex: string, streakAlpha: number) {
  const rand = mulberry32(9017);
  const albedoCanvas = createNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1400; i++) {
      const y = rand() * s;
      const bright = rand() > 0.5;
      ctx.fillStyle = bright
        ? `rgba(255,255,255,${(rand() * streakAlpha).toFixed(3)})`
        : `rgba(15,18,22,${(rand() * streakAlpha * 1.1).toFixed(3)})`;
      ctx.fillRect(0, y, s, 0.6 + rand() * 1.4);
    }
  });

  const roughCanvas = createNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#686868';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const y = rand() * s;
      const v = Math.floor(70 + rand() * 85);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 0.8 + rand() * 1.8);
    }
  });

  return {
    map: finalizeTexture(albedoCanvas, true, maxAnisotropy, 2, 2),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy, 2, 2),
  };
}

function buildGalvanisedMaps(maxAnisotropy: number) {
  const rand = mulberry32(7331);
  const albedoCanvas = createNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#B8C0C4';
    ctx.fillRect(0, 0, s, s);
    // Crystalline zinc spangle polygons
    for (let i = 0; i < 480; i++) {
      const cx = rand() * s;
      const cy = rand() * s;
      const rad = 8 + rand() * 24;
      const sides = 5 + Math.floor(rand() * 3);
      const v = Math.floor(158 + rand() * 58);
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 7},0.55)`;
      ctx.beginPath();
      for (let k = 0; k < sides; k++) {
        const ang = (k / sides) * Math.PI * 2 + rand() * 0.4;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  });

  return {
    map: finalizeTexture(albedoCanvas, true, maxAnisotropy, 3, 3),
    roughnessMap: finalizeTexture(albedoCanvas, false, maxAnisotropy, 3, 3),
  };
}

function buildPowderCoatBump(maxAnisotropy: number) {
  const rand = mulberry32(1984);
  const canvas = createNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4000; i++) {
      const v = Math.floor(108 + rand() * 40);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * s, rand() * s, 2, 2);
    }
  });
  return finalizeTexture(canvas, false, maxAnisotropy, 4, 4);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(512, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    const grad = ctx.createRadialGradient(cx, cy, s * 0.05, cx, cy, s * 0.48);
    grad.addColorStop(0, 'rgba(10, 9, 8, 0.72)');
    grad.addColorStop(0.45, 'rgba(10, 9, 8, 0.34)');
    grad.addColorStop(0.75, 'rgba(10, 9, 8, 0.10)');
    grad.addColorStop(1, 'rgba(10, 9, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWorkshopFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const rand = mulberry32(5512);
  const canvas = createNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#24221E';
    ctx.fillRect(0, 0, s, s);
    // Subtle trowelled workshop concrete grain
    for (let i = 0; i < 3200; i++) {
      const v = Math.floor(28 + rand() * 18);
      ctx.fillStyle = `rgba(${v + 4},${v + 2},${v},0.35)`;
      ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 4, 2 + rand() * 4);
    }
    // Crisp architectural drafting hairline grid
    ctx.strokeStyle = 'rgba(214, 200, 164, 0.08)';
    ctx.lineWidth = 1;
    const step = s / 4;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(s, i * step);
      ctx.stroke();
    }
  });
  return finalizeTexture(canvas, true, maxAnisotropy, 12, 12);
}

export const METAL_FINISH_PRESETS: MetalFinishPreset[] = [
  {
    id: 'corten',
    label: 'Weathered Corten',
    swatch: '#9B572A',
    note: 'Oxidised patina seen in HTDS planters, obelisks & garden structures',
    createMaterial: (maxAnisotropy) => {
      const { map, bumpMap } = buildCortenMaps(maxAnisotropy);
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.018,
        metalness: 0.28,
        roughness: 0.84,
        envMapIntensity: 0.85,
      });
    },
  },
  {
    id: 'anthracite',
    label: 'Anthracite Coat',
    swatch: '#2C3034',
    note: 'Satin dark charcoal powder-coated finish used on architectural gates',
    createMaterial: (maxAnisotropy) => {
      const bumpMap = buildPowderCoatBump(maxAnisotropy);
      return new THREE.MeshPhysicalMaterial({
        color: 0x2b2f33,
        bumpMap,
        bumpScale: 0.005,
        metalness: 0.42,
        roughness: 0.44,
        clearcoat: 0.28,
        clearcoatRoughness: 0.36,
        envMapIntensity: 1.15,
      });
    },
  },
  {
    id: 'stainless',
    label: 'Brushed Stainless',
    swatch: '#C5C9CC',
    note: 'Directional satin grain for stainless steel & bespoke architectural detailing',
    createMaterial: (maxAnisotropy) => {
      const { map, roughnessMap } = buildBrushedMaps(maxAnisotropy, '#CFD4D8', 0.13);
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map,
        roughnessMap,
        metalness: 0.94,
        roughness: 0.26,
        anisotropy: 0.72,
        anisotropyRotation: Math.PI / 2,
        envMapIntensity: 1.35,
      });
    },
  },
  {
    id: 'galvanised',
    label: 'Galvanised Steel',
    swatch: '#A7B1B7',
    note: 'Zinc-coated weather-resistant finish suited to exterior gates & frames',
    createMaterial: (maxAnisotropy) => {
      const { map, roughnessMap } = buildGalvanisedMaps(maxAnisotropy);
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map,
        roughnessMap,
        metalness: 0.82,
        roughness: 0.42,
        envMapIntensity: 1.15,
      });
    },
  },
  {
    id: 'millsteel',
    label: 'Raw Mill Steel',
    swatch: '#444139',
    note: 'Hot-rolled workshop steel tone echoing HTDS structural fabrication',
    createMaterial: (maxAnisotropy) => {
      const { map, roughnessMap } = buildBrushedMaps(maxAnisotropy, '#524E47', 0.09);
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map,
        roughnessMap,
        metalness: 0.78,
        roughness: 0.54,
        envMapIntensity: 1.0,
      });
    },
  },
];

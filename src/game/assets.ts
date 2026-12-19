import * as THREE from 'three';
import type { TerrainType } from './types';

export interface ChromaKeyOptions {
  /** Minimum RGB brightness (0-255) considered near-white background. */
  threshold?: number;
  /** Softness feather band above threshold for smooth anti-aliased edges. */
  softness?: number;
}

const imageCache = new Map<string, HTMLCanvasElement | HTMLImageElement | null>();

/**
 * Removes near-white background pixels using Canvas pixel analysis (Chroma-Key)
 * so future sprite/icon/vehicle assets dropped into public/assets/ blend cleanly
 * over the dark Glassmorphism UI and 3D world.
 */
export function removeWhiteBackground(
  img: HTMLImageElement,
  options: ChromaKeyOptions = {},
): HTMLCanvasElement {
  const threshold = options.threshold ?? 232;
  const softness = options.softness ?? 28;
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a === 0) continue;

    const minChannel = Math.min(r, g, b);
    const maxChannel = Math.max(r, g, b);
    const saturation = maxChannel - minChannel;

    // Only key neutral bright pixels so colored highlights stay intact
    if (minChannel >= threshold - softness && saturation < 38) {
      if (minChannel >= threshold) {
        data[i + 3] = 0;
      } else {
        const factor = (threshold - minChannel) / softness;
        data[i + 3] = Math.round(a * Math.max(0, Math.min(1, factor)));
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Loads an optional custom image from /assets/<filename>.
 * Returns null gracefully when the asset has not been added yet.
 */
export async function loadGameAsset(
  filename: string,
  options?: { chromaKey?: boolean; chromaOptions?: ChromaKeyOptions },
): Promise<HTMLCanvasElement | HTMLImageElement | null> {
  const cacheKey = `${filename}:${options?.chromaKey ? 'ck' : 'raw'}`;
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey) ?? null;
  }

  const cleanName = filename.replace(/^\/+/, '').replace(/^assets\//, '');
  const url = `/assets/${cleanName}`;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.decoding = 'async';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Asset unavailable: ${url}`));
      el.src = url;
    });

    const result = options?.chromaKey
      ? removeWhiteBackground(img, options.chromaOptions)
      : img;
    imageCache.set(cacheKey, result);
    return result;
  } catch {
    imageCache.set(cacheKey, null);
    return null;
  }
}

export function clearAssetCache(): void {
  imageCache.clear();
}

/**
 * Creates a crisp procedural road texture (asphalt grain + dashed lanes + edge lines).
 */
export function createRoadTexture(
  terrain: TerrainType,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const palettes: Record<TerrainType, { base: string; grain: string; stripe: string; edge: string }> = {
    city: { base: '#1a202c', grain: '#2d3748', stripe: '#f1f5f9', edge: '#38bdf8' },
    desert: { base: '#70543c', grain: '#8a684a', stripe: '#f6d992', edge: '#d97706' },
    coast: { base: '#334155', grain: '#475569', stripe: '#fef08a', edge: '#7dd3fc' },
    snow: { base: '#4a5a6e', grain: '#cbd5e1', stripe: '#f8fafc', edge: '#38bdf8' },
  };
  const pal = palettes[terrain];

  ctx.fillStyle = pal.base;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle surface aggregate noise
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197 + ((i * 13) % 97)) % 512;
    const alpha = terrain === 'snow' ? 0.16 : 0.2;
    ctx.fillStyle = i % 3 === 0 ? pal.grain : 'rgba(0,0,0,0.28)';
    ctx.globalAlpha = alpha;
    ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;

  // Tire wear tracks
  const trackGrad = ctx.createLinearGradient(0, 0, 512, 0);
  trackGrad.addColorStop(0.0, 'rgba(0,0,0,0.25)');
  trackGrad.addColorStop(0.22, 'rgba(0,0,0,0.0)');
  trackGrad.addColorStop(0.32, 'rgba(0,0,0,0.16)');
  trackGrad.addColorStop(0.5, 'rgba(0,0,0,0.0)');
  trackGrad.addColorStop(0.68, 'rgba(0,0,0,0.16)');
  trackGrad.addColorStop(0.78, 'rgba(0,0,0,0.0)');
  trackGrad.addColorStop(1.0, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = trackGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer lane borders
  ctx.fillStyle = pal.edge;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(14, 0, 10, 512);
  ctx.fillRect(488, 0, 10, 512);
  ctx.globalAlpha = 1;

  // Dashed lane dividers (3 lanes total)
  ctx.fillStyle = pal.stripe;
  const laneXs = [171, 341];
  for (const lx of laneXs) {
    ctx.fillRect(lx - 4, 24, 8, 128);
    ctx.fillRect(lx - 4, 280, 8, 128);
  }

  // Center subtle reflective studs
  ctx.fillStyle = terrain === 'city' ? '#fbbf24' : pal.stripe;
  ctx.globalAlpha = 0.72;
  for (let y = 64; y < 512; y += 128) {
    ctx.fillRect(253, y, 6, 26);
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 56);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Creates a procedural ground surface texture tailored to each terrain biome.
 */
export function createGroundTexture(
  terrain: TerrainType,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const cfg: Record<TerrainType, { bg: string; accentA: string; accentB: string }> = {
    city: { bg: '#162032', accentA: '#1e2c44', accentB: '#0f172a' },
    desert: { bg: '#c58f55', accentA: '#d6a468', accentB: '#a46f3c' },
    coast: { bg: '#d7c292', accentA: '#e5d4ab', accentB: '#b9a374' },
    snow: { bg: '#dce7f3', accentA: '#edf4fc', accentB: '#b8cbe0' },
  };
  const c = cfg[terrain];

  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, 256, 256);

  if (terrain === 'city') {
    ctx.strokeStyle = 'rgba(148,163,184,0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  } else {
    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = (y / 16) % 2 === 0 ? c.accentA : c.accentB;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + 8, 170, y - 8, 256, y);
      ctx.lineTo(256, y + 10);
      ctx.lineTo(0, y + 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  for (let i = 0; i < 1200; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97 + ((i * 7) % 31)) % 256;
    ctx.fillStyle = i % 2 === 0 ? c.accentA : c.accentB;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(42, 64);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Generates a soft radial shadow decal placed beneath vehicles and character.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.72)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a vertical sky gradient equirectangular texture for crisp horizon depth.
 */
export function createSkyTexture(topHex: string, bottomHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.52, bottomHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

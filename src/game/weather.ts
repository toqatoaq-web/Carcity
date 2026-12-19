import * as THREE from 'three';
import type { WorldBiomeHandle } from './models';
import type { TerrainType, WeatherType } from './types';

export const WEATHER_SHEET_URL = '/assets/aistudio/IMG_0324_040dc4c3.png';

export interface WeatherConfig {
  id: WeatherType;
  name: string;
  shortName: string;
  description: string;
  /** Rough normalized search region inside the 2x2 weather sheet (excluding titles) */
  region: { x: number; y: number; w: number; h: number };
  /** Fallback gradient colors before sheet finishes decoding */
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  sunColor: string;
  sunIntensity: number;
  sunOffset: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  rimColor: string;
  rimIntensity: number;
  exposure: number;
  /** Wet asphalt reflection & physics slip */
  roadRoughness: number;
  roadMetalness: number;
  gripMultiplier: number;
  /** Dynamic vehicle/street lighting */
  headlightIntensity: number;
  lampEmissive: number;
  lampPoolOpacity: number;
  archEmissive: number;
  brakeBaseEmissive: number;
  /** Drifting cloud layer & precipitation */
  cloudColor: string;
  cloudOpacity: number;
  cloudSpeed: number;
  showStarsAndMoon: boolean;
  showRain: boolean;
}

export const WEATHER_CONFIGS: Record<WeatherType, WeatherConfig> = {
  day: {
    id: 'day',
    name: 'نهار مشمس',
    shortName: 'نهار',
    description: 'سماء زرقاء وسحب بيضاء متحركة مع شمس ساطعة وظلال واضحة',
    region: { x: 0.032, y: 0.125, w: 0.455, h: 0.36 },
    skyTop: '#2a7bc8',
    skyMid: '#7ab8ea',
    skyHorizon: '#dceefa',
    fogColor: '#b7dcf5',
    fogDensity: 0.0017,
    sunColor: '#fff6de',
    sunIntensity: 2.9,
    sunOffset: [34, 52, 26],
    hemiSky: '#a8d5ff',
    hemiGround: '#546170',
    hemiIntensity: 1.25,
    rimColor: '#bae6fd',
    rimIntensity: 0.85,
    exposure: 1.12,
    roadRoughness: 0.72,
    roadMetalness: 0.06,
    gripMultiplier: 1.0,
    headlightIntensity: 0,
    lampEmissive: 0.25,
    lampPoolOpacity: 0,
    archEmissive: 0.9,
    brakeBaseEmissive: 1.4,
    cloudColor: '#ffffff',
    cloudOpacity: 0.58,
    cloudSpeed: 0.012,
    showStarsAndMoon: false,
    showRain: false,
  },
  sunset: {
    id: 'sunset',
    name: 'غروب (الساعة الذهبية)',
    shortName: 'غروب',
    description: 'إضاءة شفق برتقالية دافئة منخفضة وانعكاس ذهبي على الأسفلت والمركبة',
    region: { x: 0.512, y: 0.125, w: 0.455, h: 0.36 },
    skyTop: '#2c3252',
    skyMid: '#b8684b',
    skyHorizon: '#ffc266',
    fogColor: '#d98f5c',
    fogDensity: 0.0023,
    sunColor: '#ffaa55',
    sunIntensity: 3.1,
    sunOffset: [-12, 11, -54],
    hemiSky: '#ffbe82',
    hemiGround: '#3d2820',
    hemiIntensity: 0.95,
    rimColor: '#fb923c',
    rimIntensity: 1.45,
    exposure: 1.08,
    roadRoughness: 0.42,
    roadMetalness: 0.26,
    gripMultiplier: 1.0,
    headlightIntensity: 1.8,
    lampEmissive: 1.65,
    lampPoolOpacity: 0.26,
    archEmissive: 1.8,
    brakeBaseEmissive: 2.0,
    cloudColor: '#ffb57a',
    cloudOpacity: 0.62,
    cloudSpeed: 0.01,
    showStarsAndMoon: false,
    showRain: false,
  },
  night: {
    id: 'night',
    name: 'ليل بالنجوم والقمر',
    shortName: 'ليل',
    description: 'سماء ليلية مرصعة بنجوم متحركة وقمر مع كشافات السيارة وأعمدة الشارع',
    region: { x: 0.032, y: 0.585, w: 0.455, h: 0.36 },
    skyTop: '#030816',
    skyMid: '#0b1833',
    skyHorizon: '#1c2b4a',
    fogColor: '#0c1528',
    fogDensity: 0.0031,
    sunColor: '#93c5fd',
    sunIntensity: 0.0, // Sunlight completely off at night!
    sunOffset: [-24, 34, -26],
    hemiSky: '#3b5b92',
    hemiGround: '#0a0f1d',
    hemiIntensity: 0.62,
    rimColor: '#60a5fa',
    rimIntensity: 0.95,
    exposure: 0.98,
    roadRoughness: 0.46,
    roadMetalness: 0.22,
    gripMultiplier: 1.0,
    headlightIntensity: 9.0,
    lampEmissive: 3.8,
    lampPoolOpacity: 0.58,
    archEmissive: 2.8,
    brakeBaseEmissive: 2.8,
    cloudColor: '#263859',
    cloudOpacity: 0.26,
    cloudSpeed: 0.006,
    showStarsAndMoon: true,
    showRain: false,
  },
  stormy: {
    id: 'stormy',
    name: 'غائم وعاصف',
    shortName: 'عاصف',
    description: 'سحب داكنة كثيفة وأمطار 3D على الكاميرا وأسفلت رطب عاكس منزلق',
    region: { x: 0.512, y: 0.585, w: 0.455, h: 0.36 },
    skyTop: '#1f262e',
    skyMid: '#3d4752',
    skyHorizon: '#707c87',
    fogColor: '#4c5763',
    fogDensity: 0.0038,
    sunColor: '#cbd5e1',
    sunIntensity: 0.85,
    sunOffset: [16, 40, 20],
    hemiSky: '#7d8a99',
    hemiGround: '#242b33',
    hemiIntensity: 0.92,
    rimColor: '#94a3b8',
    rimIntensity: 0.75,
    exposure: 0.95,
    roadRoughness: 0.14, // Wet reflective asphalt!
    roadMetalness: 0.42,
    gripMultiplier: 0.84, // Subtle wet road slip
    headlightIntensity: 3.8,
    lampEmissive: 2.4,
    lampPoolOpacity: 0.42,
    archEmissive: 2.1,
    brakeBaseEmissive: 2.4,
    cloudColor: '#374151',
    cloudOpacity: 0.82,
    cloudSpeed: 0.032,
    showStarsAndMoon: false,
    showRain: true,
  },
};

export const WEATHER_LIST: WeatherConfig[] = [
  WEATHER_CONFIGS.day,
  WEATHER_CONFIGS.sunset,
  WEATHER_CONFIGS.night,
  WEATHER_CONFIGS.stormy,
];

// Global caches for sliced preview dataURLs & decoded source sheet
const previewUrlCache: Partial<Record<WeatherType, string>> = {};
const cropBoxCache: Partial<Record<WeatherType, { sx: number; sy: number; sw: number; sh: number }>> = {};
let sheetPromise: Promise<HTMLImageElement | null> | null = null;

function loadWeatherSheet(): Promise<HTMLImageElement | null> {
  if (sheetPromise) return sheetPromise;
  sheetPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = WEATHER_SHEET_URL;
  });
  return sheetPromise;
}

/**
 * Finds the exact inner photo rectangle inside a quadrant by stripping off bright white sheet borders
 * and rounded corner bleed (with safe inset so zero white rim pixels ever appear).
 */
function detectCardBounds(
  img: HTMLImageElement,
  id: WeatherType,
): { sx: number; sy: number; sw: number; sh: number } {
  if (cropBoxCache[id]) return cropBoxCache[id]!;
  const reg = WEATHER_CONFIGS[id].region;
  const rx = Math.floor(reg.x * img.naturalWidth);
  const ry = Math.floor(reg.y * img.naturalHeight);
  const rw = Math.max(20, Math.floor(reg.w * img.naturalWidth));
  const rh = Math.max(20, Math.floor(reg.h * img.naturalHeight));

  const fallback = {
    sx: rx + Math.round(rw * 0.025),
    sy: ry + Math.round(rh * 0.045),
    sw: Math.round(rw * 0.95),
    sh: Math.round(rh * 0.91),
  };

  try {
    const canvas = document.createElement('canvas');
    canvas.width = rw;
    canvas.height = rh;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return fallback;
    ctx.drawImage(img, rx, ry, rw, rh, 0, 0, rw, rh);
    const data = ctx.getImageData(0, 0, rw, rh).data;

    const isPaperBg = (x: number, y: number): boolean => {
      const i = (y * rw + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      return r > 236 && g > 236 && b > 234;
    };

    const midY = Math.floor(rh * 0.5);
    const midX = Math.floor(rw * 0.5);
    let left = 0;
    while (left < rw * 0.25 && isPaperBg(left, midY)) left++;
    let right = rw - 1;
    while (right > rw * 0.75 && isPaperBg(right, midY)) right--;
    let top = 0;
    while (top < rh * 0.25 && isPaperBg(midX, top)) top++;
    let bottom = rh - 1;
    while (bottom > rh * 0.75 && isPaperBg(midX, bottom)) bottom--;

    // Trim a few extra pixels to cleanly skip rounded-corner white edges
    const inset = 6;
    const sx = rx + left + inset;
    const sy = ry + top + inset;
    const sw = Math.max(40, right - left - inset * 2);
    const sh = Math.max(40, bottom - top - inset * 2);
    const res = { sx, sy, sw, sh };
    cropBoxCache[id] = res;
    return res;
  } catch {
    return fallback;
  }
}

export async function loadWeatherPreviewUrl(id: WeatherType): Promise<string | null> {
  if (previewUrlCache[id]) return previewUrlCache[id]!;
  const img = await loadWeatherSheet();
  if (!img) return null;
  try {
    const b = detectCardBounds(img, id);
    const outW = 384;
    const outH = Math.round((outW * b.sh) / b.sw);
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, b.sx, b.sy, b.sw, b.sh, 0, 0, outW, outH);
    const url = canvas.toDataURL('image/jpeg', 0.88);
    previewUrlCache[id] = url;
    return url;
  } catch {
    return null;
  }
}

function buildFallbackSkyTexture(cfg: WeatherConfig): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, cfg.skyTop);
    g.addColorStop(0.32, cfg.skyMid);
    g.addColorStop(0.52, cfg.skyHorizon);
    g.addColorStop(0.58, cfg.fogColor);
    g.addColorStop(1.0, cfg.skyTop);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Converts a cropped weather horizon photo into a seamless 360° equirectangular Sky Dome texture
 * so the exact artwork clouds, sun/moon glow, and distant hills wrap smoothly behind the 3D road!
 */
function buildEquirectangularSkyTexture(
  img: HTMLImageElement,
  cfg: WeatherConfig,
): THREE.CanvasTexture {
  const b = detectCardBounds(img, cfg.id);
  const outW = 1024;
  const outH = 512;
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return buildFallbackSkyTexture(cfg);

  // Use upper 70% of photo (pure sky + clouds + horizon mountains, excluding bottom asphalt)
  const skyCropH = Math.max(20, Math.round(b.sh * 0.72));

  // Base vertical gradient fills zenith and lower nadir cleanly
  const bgGrad = ctx.createLinearGradient(0, 0, 0, outH);
  bgGrad.addColorStop(0.0, cfg.skyTop);
  bgGrad.addColorStop(0.28, cfg.skyMid);
  bgGrad.addColorStop(0.52, cfg.skyHorizon);
  bgGrad.addColorStop(0.62, cfg.fogColor);
  bgGrad.addColorStop(1.0, cfg.hemiGround);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, outW, outH);

  // Draw left half + mirrored right half for seamless 360° horizontal wrap with no seam!
  const drawTop = Math.round(outH * 0.08);
  const drawH = Math.round(outH * 0.48);
  const halfW = outW / 2;

  ctx.drawImage(img, b.sx, b.sy, b.sw, skyCropH, 0, drawTop, halfW, drawH);

  ctx.save();
  ctx.translate(outW, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(img, b.sx, b.sy, b.sw, skyCropH, 0, drawTop, halfW, drawH);
  ctx.restore();

  // Soft blend at zenith so overhead dome matches top sky color seamlessly
  const topFade = ctx.createLinearGradient(0, 0, 0, drawTop + 42);
  topFade.addColorStop(0, cfg.skyTop);
  topFade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(0, 0, outW, drawTop + 42);

  // Soft horizon atmospheric haze blending cleanly into ground/fog
  const botFade = ctx.createLinearGradient(0, drawTop + drawH - 28, 0, outH);
  botFade.addColorStop(0, 'rgba(0,0,0,0)');
  botFade.addColorStop(0.22, cfg.fogColor);
  botFade.addColorStop(1, cfg.fogColor);
  ctx.fillStyle = botFade;
  ctx.fillRect(0, drawTop + drawH - 28, outW, outH - (drawTop + drawH - 28));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createCloudBandTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    // Procedural fluffy layered clouds wrapping horizontally
    const puffs = [
      [48, 72, 52, 26],
      [96, 60, 62, 30],
      [152, 74, 48, 22],
      [255, 64, 72, 32],
      [310, 74, 58, 26],
      [398, 58, 66, 28],
      [455, 72, 54, 24],
    ];
    for (const [cx, cy, rx, ry] of puffs) {
      const grad = ctx.createRadialGradient(cx, cy - ry * 0.25, 4, cx, cy, rx);
      grad.addColorStop(0, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.55, 'rgba(241,245,249,0.52)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;
  return tex;
}

function createMoonTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    // Outer soft halo
    const glow = ctx.createRadialGradient(64, 64, 22, 64, 64, 62);
    glow.addColorStop(0, 'rgba(226,238,255,0.9)');
    glow.addColorStop(0.45, 'rgba(186,214,255,0.28)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Bright crescent disk using destination-out
    ctx.save();
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(64, 64, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(54, 58, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class WeatherSystem3D {
  readonly group = new THREE.Group();
  private currentWeather: WeatherType = 'day';
  private domeGeo: THREE.SphereGeometry;
  private domeMat: THREE.MeshBasicMaterial;
  private domeMesh: THREE.Mesh;
  private cloudTex: THREE.CanvasTexture;
  private cloudGeo: THREE.CylinderGeometry;
  private cloudMat: THREE.MeshBasicMaterial;
  private cloudMesh: THREE.Mesh;
  private starsGeo: THREE.BufferGeometry;
  private starsMat: THREE.PointsMaterial;
  private stars: THREE.Points;
  private moonTex: THREE.CanvasTexture;
  private moonGeo: THREE.PlaneGeometry;
  private moonMat: THREE.MeshBasicMaterial;
  private moonMesh: THREE.Mesh;
  private rainCount = 340;
  private rainGeo: THREE.BufferGeometry;
  private rainPositions: Float32Array;
  private rainMat: THREE.LineBasicMaterial;
  private rainLines: THREE.LineSegments;
  private skyTexCache: Partial<Record<WeatherType, THREE.CanvasTexture>> = {};
  private loadedFromSheet: Partial<Record<WeatherType, boolean>> = {};
  private activeSkyTex: THREE.CanvasTexture;
  private disposed = false;

  constructor(scene: THREE.Scene) {
    // 1. 360° Sky Dome
    this.domeGeo = new THREE.SphereGeometry(420, 32, 20);
    this.activeSkyTex = buildFallbackSkyTexture(WEATHER_CONFIGS.day);
    this.skyTexCache.day = this.activeSkyTex;
    this.domeMat = new THREE.MeshBasicMaterial({
      map: this.activeSkyTex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.domeMesh = new THREE.Mesh(this.domeGeo, this.domeMat);
    // Rotate dome so horizon center faces straight ahead along -Z
    this.domeMesh.rotation.y = Math.PI * 0.5;
    this.group.add(this.domeMesh);

    // 2. Drifting 3D Cloud Band
    this.cloudTex = createCloudBandTexture();
    this.cloudGeo = new THREE.CylinderGeometry(285, 310, 88, 36, 1, true);
    this.cloudMat = new THREE.MeshBasicMaterial({
      map: this.cloudTex,
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: 0.55,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.cloudMesh = new THREE.Mesh(this.cloudGeo, this.cloudMat);
    this.cloudMesh.position.y = 66;
    this.group.add(this.cloudMesh);

    // 3. Twinkling Starfield (night only)
    const starCount = 460;
    const starCoords = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * (Math.PI * 0.44);
      const r = 365;
      starCoords[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starCoords[i * 3 + 1] = Math.cos(phi) * r + 10;
      starCoords[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    this.starsGeo = new THREE.BufferGeometry();
    this.starsGeo.setAttribute('position', new THREE.BufferAttribute(starCoords, 3));
    this.starsMat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 2.3,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      fog: false,
    });
    this.stars = new THREE.Points(this.starsGeo, this.starsMat);
    this.stars.visible = false;
    this.group.add(this.stars);

    // 4. Crescent Moon (night only)
    this.moonTex = createMoonTexture();
    this.moonGeo = new THREE.PlaneGeometry(54, 54);
    this.moonMat = new THREE.MeshBasicMaterial({
      map: this.moonTex,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    this.moonMesh = new THREE.Mesh(this.moonGeo, this.moonMat);
    this.moonMesh.position.set(110, 145, -260);
    this.moonMesh.lookAt(0, 0, 0);
    this.moonMesh.visible = false;
    this.group.add(this.moonMesh);

    // 5. 3D Slanted Rain Streaks surrounding the camera (stormy only)
    this.rainPositions = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      const rx = (Math.random() - 0.5) * 44;
      const ry = Math.random() * 24;
      const rz = (Math.random() - 0.5) * 48;
      this.writeRainStreak(i, rx, ry, rz);
    }
    this.rainGeo = new THREE.BufferGeometry();
    this.rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(this.rainGeo, this.rainMat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    scene.add(this.rainLines);

    scene.add(this.group);

    // Kick off async load & decode of the attached 4-sky sheet for crisp Sky Dome artwork
    void this.hydrateSheetTextures();
  }

  private writeRainStreak(i: number, x: number, y: number, z: number): void {
    const base = i * 6;
    this.rainPositions[base] = x;
    this.rainPositions[base + 1] = y;
    this.rainPositions[base + 2] = z;
    this.rainPositions[base + 3] = x + 0.14;
    this.rainPositions[base + 4] = y - 1.35;
    this.rainPositions[base + 5] = z + 0.25;
  }

  private async hydrateSheetTextures(): Promise<void> {
    const img = await loadWeatherSheet();
    if (!img || this.disposed) return;
    for (const cfg of WEATHER_LIST) {
      if (this.disposed) return;
      const tex = buildEquirectangularSkyTexture(img, cfg);
      const old = this.skyTexCache[cfg.id];
      this.skyTexCache[cfg.id] = tex;
      this.loadedFromSheet[cfg.id] = true;
      if (this.currentWeather === cfg.id) {
        this.domeMat.map = tex;
        this.domeMat.needsUpdate = true;
        this.activeSkyTex = tex;
      }
      if (old && old !== tex) old.dispose();
    }
  }

  getConfig(): WeatherConfig {
    return WEATHER_CONFIGS[this.currentWeather];
  }

  applyWeather(
    weather: WeatherType,
    terrain: TerrainType,
    lights: {
      sunLight: THREE.DirectionalLight;
      hemiLight: THREE.HemisphereLight;
      rimLight: THREE.DirectionalLight;
    },
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    biome: WorldBiomeHandle | null,
  ): void {
    this.currentWeather = weather;
    const cfg = WEATHER_CONFIGS[weather];

    // Sky Dome texture
    let tex = this.skyTexCache[weather];
    if (!tex) {
      tex = buildFallbackSkyTexture(cfg);
      this.skyTexCache[weather] = tex;
    }
    this.domeMat.map = tex;
    this.domeMat.needsUpdate = true;
    this.activeSkyTex = tex;

    // Scene fog matches sky horizon cleanly
    scene.background = new THREE.Color(cfg.fogColor);
    scene.fog = new THREE.FogExp2(cfg.fogColor, cfg.fogDensity);

    // Dynamic lights
    lights.sunLight.color.set(cfg.sunColor);
    lights.sunLight.intensity = cfg.sunIntensity;
    lights.sunLight.visible = cfg.sunIntensity > 0.01;
    lights.hemiLight.color.set(cfg.hemiSky);
    lights.hemiLight.groundColor.set(cfg.hemiGround);
    lights.hemiLight.intensity = cfg.hemiIntensity;
    lights.rimLight.color.set(cfg.rimColor);
    lights.rimLight.intensity = cfg.rimIntensity;
    renderer.toneMappingExposure = cfg.exposure;

    // Cloud band, stars/moon, rain visibility
    this.cloudMat.color.set(cfg.cloudColor);
    this.cloudMat.opacity = cfg.cloudOpacity;
    this.stars.visible = cfg.showStarsAndMoon;
    this.moonMesh.visible = cfg.showStarsAndMoon;
    this.rainLines.visible = cfg.showRain;

    // Biome wet asphalt + night streetlamps + glowing road light pools
    if (biome) {
      const baseRough = terrain === 'snow' ? 0.34 : terrain === 'city' ? cfg.roadRoughness : Math.min(0.88, cfg.roadRoughness + 0.14);
      const baseMetal = terrain === 'snow' ? Math.max(0.18, cfg.roadMetalness) : cfg.roadMetalness;
      biome.roadMaterial.roughness = weather === 'stormy' ? 0.13 : baseRough;
      biome.roadMaterial.metalness = weather === 'stormy' ? 0.44 : baseMetal;
      biome.roadMaterial.needsUpdate = true;

      biome.lampBulbMaterial.emissiveIntensity = cfg.lampEmissive;
      biome.lampPoolMaterial.opacity = cfg.lampPoolOpacity;
      biome.archGlowMaterial.emissiveIntensity = cfg.archEmissive;
    }
  }

  update(
    dt: number,
    elapsedSec: number,
    cameraPos: THREE.Vector3,
    sunLight: THREE.DirectionalLight,
    focusPos: THREE.Vector3,
  ): void {
    const cfg = WEATHER_CONFIGS[this.currentWeather];

    // Keep Sky Dome centered on camera XZ so the horizon is infinitely distant
    this.group.position.set(cameraPos.x, 0, cameraPos.z);

    // Anchor sun/moon light direction relative to focus (low golden angle on sunset!)
    const [ox, oy, oz] = cfg.sunOffset;
    sunLight.position.set(focusPos.x + ox, oy, focusPos.z + oz);

    // Drift 3D clouds smoothly across the sky
    this.cloudTex.offset.x = (this.cloudTex.offset.x + cfg.cloudSpeed * dt) % 1;

    // Subtle night sky rotation & twinkling stars
    if (this.stars.visible) {
      this.stars.rotation.y += dt * 0.014;
      this.starsMat.opacity = 0.78 + Math.sin(elapsedSec * 2.4) * 0.16;
    }

    // Animate 3D rain streaks around the camera when stormy
    if (this.rainLines.visible) {
      this.rainLines.position.set(cameraPos.x, 0, cameraPos.z);
      const attr = this.rainGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < this.rainCount; i++) {
        const b = i * 6;
        let x = this.rainPositions[b] - 2.2 * dt;
        let y = this.rainPositions[b + 1] - 32 * dt;
        let z = this.rainPositions[b + 2] + 3.8 * dt;
        if (y < -0.5) {
          x = (Math.random() - 0.5) * 44;
          y = 19 + Math.random() * 6;
          z = (Math.random() - 0.5) * 48;
        }
        this.writeRainStreak(i, x, y, z);
      }
      attr.needsUpdate = true;
    }
  }

  dispose(): void {
    this.disposed = true;
    if (this.group.parent) this.group.parent.remove(this.group);
    if (this.rainLines.parent) this.rainLines.parent.remove(this.rainLines);
    this.domeGeo.dispose();
    this.domeMat.dispose();
    this.cloudTex.dispose();
    this.cloudGeo.dispose();
    this.cloudMat.dispose();
    this.starsGeo.dispose();
    this.starsMat.dispose();
    this.moonTex.dispose();
    this.moonGeo.dispose();
    this.moonMat.dispose();
    this.rainGeo.dispose();
    this.rainMat.dispose();
    Object.values(this.skyTexCache).forEach((t) => t?.dispose());
  }
}

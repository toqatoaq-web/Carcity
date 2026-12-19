import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cog,
  Disc,
  Flame,
  Gauge,
  Palette,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import { createContactShadowTexture } from '../game/assets';
import {
  AERO_STYLES,
  computeEffectiveVehicleStats,
  getUpgradeCost,
  getVehicleSpec,
  getVehicleUpgrades,
  PAINT_COLORS,
  PAINT_FINISHES,
  RIDE_HEIGHTS,
  VEHICLES,
  WHEEL_STYLES,
} from '../game/storage';
import type {
  AeroStyle,
  PaintFinish,
  RideHeight,
  SaveData,
  UpgradeKey,
  UpgradeLevels,
  WheelStyle,
} from '../game/types';
import { applyVehicleCustomization } from '../game/vehicleCustomization';
import { buildVehicle3D, type VehicleRig } from '../game/vehicles';

interface GarageUpgradeProps {
  save: SaveData;
  onClose: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onBuyUpgrade: (vehicleId: string, key: UpgradeKey) => void;
  onUpdateCustomization: (vehicleId: string, patch: Partial<UpgradeLevels>, cost?: number) => void;
  onDriveNow: (vehicleId: string) => void;
}

const DIAGRAM_SHEET_URL = '/assets/aistudio/IMG_0323_ec54b799.png';

type PartIconKey = 'engine' | 'gearbox' | 'nitro' | 'tires' | 'brakes' | 'aero';

const PART_CROPS: Record<PartIconKey, { x: number; y: number; w: number; h: number }> = {
  engine: { x: 0.044, y: 0.21, w: 0.135, h: 0.18 },
  gearbox: { x: 0.045, y: 0.48, w: 0.2, h: 0.16 },
  nitro: { x: 0.048, y: 0.72, w: 0.195, h: 0.22 },
  tires: { x: 0.706, y: 0.21, w: 0.252, h: 0.145 },
  brakes: { x: 0.745, y: 0.56, w: 0.212, h: 0.14 },
  aero: { x: 0.745, y: 0.84, w: 0.212, h: 0.115 },
};

const iconCache: Partial<Record<PartIconKey, string>> = {};
let sheetLoadPromise: Promise<HTMLImageElement | null> | null = null;

function loadDiagramSheet(): Promise<HTMLImageElement | null> {
  if (sheetLoadPromise) return sheetLoadPromise;
  sheetLoadPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = DIAGRAM_SHEET_URL;
  });
  return sheetLoadPromise;
}

function cropChromaPart(img: HTMLImageElement, key: PartIconKey): string | null {
  if (iconCache[key]) return iconCache[key]!;
  try {
    const c = PART_CROPS[key];
    const sx = Math.floor(c.x * img.naturalWidth);
    const sy = Math.floor(c.y * img.naturalHeight);
    const sw = Math.max(1, Math.floor(c.w * img.naturalWidth));
    const sh = Math.max(1, Math.floor(c.h * img.naturalHeight));

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

    const frame = ctx.getImageData(0, 0, sw, sh);
    const data = frame.data;
    // Remove bright near-white card backdrop while keeping metallic highlights intact
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 236 && sat < 0.1) {
        data[i + 3] = 0;
      } else if (lum > 218 && sat < 0.12) {
        data[i + 3] = Math.round(((236 - lum) / 18) * 255);
      }
    }
    ctx.putImageData(frame, 0, 0);
    const url = canvas.toDataURL('image/png');
    iconCache[key] = url;
    return url;
  } catch {
    return null;
  }
}

const PartThumb: React.FC<{
  partKey: PartIconKey;
  fallback: React.ReactNode;
  className?: string;
}> = ({ partKey, fallback, className = 'w-16 h-12' }) => {
  const [src, setSrc] = useState<string | null>(() => iconCache[partKey] ?? null);

  useEffect(() => {
    if (iconCache[partKey]) {
      setSrc(iconCache[partKey]!);
      return;
    }
    let alive = true;
    void loadDiagramSheet().then((img) => {
      if (!alive || !img) return;
      const url = cropChromaPart(img, partKey);
      if (url) setSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [partKey]);

  if (!src) {
    return (
      <div className={`${className} rounded-xl bg-slate-800/70 border border-slate-700/60 flex items-center justify-center shrink-0`}>
        {fallback}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={partKey}
      draggable={false}
      className={`${className} object-contain shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]`}
    />
  );
};

const StarRow: React.FC<{ level: number; max?: number; activeColor?: string }> = ({
  level,
  max = 5,
  activeColor = 'text-amber-400 fill-amber-400',
}) => (
  <div className="flex items-center gap-0.5" dir="ltr">
    {Array.from({ length: max }).map((_, idx) => (
      <Star
        key={idx}
        className={`w-3.5 h-3.5 transition ${
          idx < level ? activeColor : 'text-slate-600/80 fill-slate-800/40'
        }`}
      />
    ))}
  </div>
);

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const info = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(info);
  } catch {
    return true;
  }
}

function createTurntableDeckTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size / 2);
    grad.addColorStop(0, '#2a3342');
    grad.addColorStop(0.55, '#1b222e');
    grad.addColorStop(0.86, '#131823');
    grad.addColorStop(1, '#0b0f18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric blueprint rings
    ctx.strokeStyle = 'rgba(148,163,184,0.16)';
    ctx.lineWidth = 2;
    for (const r of [90, 155, 208, 240]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Radial panel seams
    ctx.strokeStyle = 'rgba(15,23,42,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
      ctx.lineTo(cx + Math.cos(a) * 245, cy + Math.sin(a) * 245);
      ctx.stroke();
    }

    // Tech bolts near rim
    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const TurntableShowroom: React.FC<{
  vehicleId: string;
  upgrades: UpgradeLevels;
}> = ({ vehicleId, upgrades }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<VehicleRig | null>(null);
  const turntableRef = useRef<THREE.Group | null>(null);
  const vehicleHolderRef = useRef<THREE.Group | null>(null);
  const shadowTexRef = useRef<THREE.CanvasTexture | null>(null);
  const fitCameraRef = useRef<((id: string) => void) | null>(null);
  const dragStateRef = useRef({
    dragging: false,
    lastX: 0,
    targetYaw: 0.65,
    currentYaw: 0.65,
    velocity: 0,
    idleTimer: 2,
  });

  // Initialize Three.js Showroom once
  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;
    const isSoftware = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftware,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

    const w = Math.max(1, host.clientWidth || 480);
    const h = Math.max(1, host.clientHeight || 360);
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.2, 80);
    camera.position.set(0, 2.35, 7.6);
    camera.lookAt(0, 0.72, 0);

    // Three-point studio lighting
    const hemi = new THREE.HemisphereLight(0xcbe6ff, 0x162032, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.7);
    cyanRim.position.set(-7, 4, -5);
    scene.add(cyanRim);

    const amberRim = new THREE.DirectionalLight(0xfb923c, 1.15);
    amberRim.position.set(7, 3, -6);
    scene.add(amberRim);

    const shadowTex = createContactShadowTexture();
    shadowTexRef.current = shadowTex;

    const turntable = new THREE.Group();
    turntableRef.current = turntable;
    scene.add(turntable);

    // Circular metallic turntable deck
    const deckTex = createTurntableDeckTexture();
    const deckGeo = new THREE.CylinderGeometry(3.35, 3.65, 0.28, 48);
    const deckTopMat = new THREE.MeshStandardMaterial({
      map: deckTex,
      metalness: 0.62,
      roughness: 0.34,
    });
    const deckSideMat = new THREE.MeshStandardMaterial({
      color: 0x1a2333,
      metalness: 0.78,
      roughness: 0.28,
    });
    const deck = new THREE.Mesh(deckGeo, [deckSideMat, deckTopMat, deckSideMat]);
    deck.position.y = -0.14;
    turntable.add(deck);

    // Outer stepped pedestal ring
    const baseRingGeo = new THREE.CylinderGeometry(3.75, 4.05, 0.16, 48);
    const baseRingMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.75,
      roughness: 0.32,
    });
    const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat);
    baseRing.position.y = -0.34;
    turntable.add(baseRing);

    // Glowing cyan (left arc) & amber (right arc) LED edge segments matching diagram!
    const ledGeo = new THREE.BoxGeometry(0.95, 0.045, 0.09);
    const cyanLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const amberLedMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const totalLeds = 12;
    for (let i = 0; i < totalLeds; i++) {
      const a = (i / totalLeds) * Math.PI * 2;
      const isCyan = i % 2 === 0 ? Math.sin(a) <= 0.1 : Math.sin(a) < -0.1;
      const led = new THREE.Mesh(ledGeo, isCyan ? cyanLedMat : amberLedMat);
      led.position.set(Math.cos(a) * 3.56, -0.12, Math.sin(a) * 3.56);
      led.rotation.y = -a + Math.PI / 2;
      turntable.add(led);
    }

    // Subtle glowing under-ring circle
    const glowRingGeo = new THREE.RingGeometry(3.85, 4.18, 64);
    const glowRingMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = -0.41;
    turntable.add(glowRing);

    const holder = new THREE.Group();
    vehicleHolderRef.current = holder;
    turntable.add(holder);

    // Build initial vehicle
    const initSpec = getVehicleSpec(vehicleId);
    const initRig = buildVehicle3D(initSpec, shadowTex);
    applyVehicleCustomization(initRig, initSpec, upgrades);
    holder.add(initRig.root);
    rigRef.current = initRig;

    // Tune camera distance per vehicle category
    const fitCamera = (id: string) => {
      const sp = getVehicleSpec(id);
      const isTwo = sp.category === 'moto' || sp.category === 'bicycle';
      const isSuv = sp.category === 'suv';
      if (isTwo) {
        camera.position.set(0, 1.48, 4.35);
        camera.lookAt(0, 0.72, 0);
      } else if (isSuv) {
        camera.position.set(0, 2.75, 8.6);
        camera.lookAt(0, 0.92, 0);
      } else {
        camera.position.set(0, 2.25, 7.65);
        camera.lookAt(0, 0.72, 0);
      }
    };
    fitCameraRef.current = fitCamera;
    fitCamera(vehicleId);

    const handleResize = () => {
      if (!host) return;
      const rw = Math.max(1, host.clientWidth);
      const rh = Math.max(1, host.clientHeight);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(host);

    let lastMs = performance.now();
    const renderLoop = (nowMs: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      const d = dragStateRef.current;
      if (!d.dragging) {
        if (Math.abs(d.velocity) > 0.001) {
          d.targetYaw += d.velocity;
          d.velocity *= Math.pow(0.88, dt * 60);
        } else if (d.idleTimer > 0) {
          d.idleTimer -= dt;
        } else {
          d.targetYaw += dt * 0.3;
        }
      }
      d.currentYaw = THREE.MathUtils.damp(d.currentYaw, d.targetYaw, 8, dt);
      turntable.rotation.y = d.currentYaw;

      // Subtle alive wheel pulse on turntable
      renderer.render(scene, camera);

      if (isSoftware) {
        rafId = window.setTimeout(() => renderLoop(performance.now()), 90);
      } else {
        rafId = requestAnimationFrame(renderLoop);
      }
    };
    renderLoop(lastMs);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(rafId);
      ro.disconnect();
      if (rigRef.current) {
        rigRef.current.dispose();
        rigRef.current = null;
      }
      deckTex.dispose();
      deckGeo.dispose();
      deckTopMat.dispose();
      deckSideMat.dispose();
      baseRingGeo.dispose();
      baseRingMat.dispose();
      ledGeo.dispose();
      cyanLedMat.dispose();
      amberLedMat.dispose();
      glowRingGeo.dispose();
      glowRingMat.dispose();
      shadowTex.dispose();
      shadowTexRef.current = null;
      envTarget.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild 3D vehicle ONLY when vehicleId changes
  useEffect(() => {
    const holder = vehicleHolderRef.current;
    const shadowTex = shadowTexRef.current;
    if (!holder || !shadowTex) return;

    if (rigRef.current) {
      holder.remove(rigRef.current.root);
      rigRef.current.dispose();
      rigRef.current = null;
    }
    const spec = getVehicleSpec(vehicleId);
    const rig = buildVehicle3D(spec, shadowTex);
    applyVehicleCustomization(rig, spec, upgrades);
    holder.add(rig.root);
    rigRef.current = rig;
    fitCameraRef.current?.(vehicleId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicleId]);

  // Apply paint, finish, wheels, ride height, aero INSTANTLY without rebuilding WebGL!
  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    const spec = getVehicleSpec(vehicleId);
    applyVehicleCustomization(rig, spec, upgrades);
  }, [vehicleId, upgrades]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current.dragging = true;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.velocity = 0;
    dragStateRef.current.idleTimer = 2.4;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    dragStateRef.current.lastX = e.clientX;
    const delta = dx * 0.011;
    dragStateRef.current.targetYaw += delta;
    dragStateRef.current.velocity = delta;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current.dragging = false;
  };

  const rotateBy = (rad: number) => {
    dragStateRef.current.targetYaw += rad;
    dragStateRef.current.idleTimer = 2.8;
  };

  return (
    <div className="relative w-full h-full min-h-[290px] sm:min-h-[380px] lg:min-h-[460px] flex flex-col items-center justify-center select-none">
      {/* Radial Showroom Studio Aura behind canvas */}
      <div
        className="pointer-events-none absolute inset-0 rounded-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(56,189,248,0.16) 0%, rgba(15,23,42,0.28) 52%, rgba(6,11,22,0) 78%)',
        }}
      />

      {/* Interactive 3D Canvas Drag Zone */}
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ touchAction: 'none' }}
        className="relative z-10 w-full flex-1 cursor-grab active:cursor-grabbing"
        aria-label="منصة عرض المركبة ثلاثية الأبعاد — اسحب للتدوير"
      />

      {/* Compact Orbit Controls Bar */}
      <div className="relative z-20 flex items-center gap-2 -mt-3 mb-1">
        <button
          type="button"
          onClick={() => rotateBy(-0.65)}
          className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
          aria-label="تدوير لليسار"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="glass-hud px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-300">
          اسحب للتدوير 360°
        </div>
        <button
          type="button"
          onClick={() => rotateBy(0.65)}
          className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
          aria-label="تدوير لليمين"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const GarageUpgrade: React.FC<GarageUpgradeProps> = ({
  save,
  onClose,
  onSelectVehicle,
  onBuyUpgrade,
  onUpdateCustomization,
  onDriveNow,
}) => {
  const vehicleId = save.selectedVehicleId;
  const spec = useMemo(() => getVehicleSpec(vehicleId), [vehicleId]);
  const upgrades = useMemo(() => getVehicleUpgrades(save, vehicleId), [save, vehicleId]);
  const effective = useMemo(() => computeEffectiveVehicleStats(spec, upgrades), [spec, upgrades]);
  const isTwoWheeler = spec.category === 'moto' || spec.category === 'bicycle';

  const currentIdx = VEHICLES.findIndex((v) => v.id === vehicleId);
  const switchVehicle = (dir: 1 | -1) => {
    const next = VEHICLES[(currentIdx + dir + VEHICLES.length) % VEHICLES.length];
    onSelectVehicle(next.id);
  };

  const renderUpgradeBtn = (key: UpgradeKey, labelPrefix = 'ترقية') => {
    const lvl = upgrades[key];
    const isMax = lvl >= 5;
    const cost = getUpgradeCost(key, lvl);
    const canBuy = !isMax && save.cash >= cost;
    return (
      <button
        type="button"
        onClick={() => onBuyUpgrade(vehicleId, key)}
        disabled={!canBuy}
        className={`w-full rounded-xl py-1.5 px-2 text-[11px] font-extrabold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
          isMax
            ? 'bg-emerald-500/20 border border-emerald-400/45 text-emerald-300'
            : 'bg-gradient-to-l from-sky-500/25 to-blue-600/25 border border-sky-400/60 hover:border-sky-300 text-sky-100'
        }`}
      >
        {isMax ? 'المستوى الأقصى ✓' : `${labelPrefix} (${lvl}/5) · $${cost.toLocaleString()}`}
      </button>
    );
  };

  const handleWheelSelect = (styleId: WheelStyle, price: number) => {
    if (upgrades.wheelStyle === styleId) return;
    if (price > 0 && save.cash < price) return;
    onUpdateCustomization(vehicleId, { wheelStyle: styleId }, price);
  };

  const handlePaintColor = (hex: string | undefined) => {
    onUpdateCustomization(vehicleId, { paintColor: hex }, 0);
  };

  const handleFinish = (finish: PaintFinish) => {
    onUpdateCustomization(vehicleId, { paintFinish: finish }, 0);
  };

  const handleRideHeight = (height: RideHeight) => {
    onUpdateCustomization(vehicleId, { rideHeight: height }, 0);
  };

  const handleAeroStyle = (style: AeroStyle) => {
    onUpdateCustomization(vehicleId, { aeroStyle: style }, 0);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto custom-scroll text-white"
      style={{
        background:
          'radial-gradient(ellipse at 50% 42%, #13213c 0%, #0a1222 58%, #050914 100%)',
      }}
      dir="rtl"
    >
      <div className="min-h-full w-full max-w-[1440px] mx-auto px-3 sm:px-5 py-3 sm:py-4 flex flex-col gap-3">
        {/* Top Bar matching Diagram Title "ترقية وتطوير السيارة" */}
        <header className="glass-panel rounded-2xl px-3.5 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
              aria-label="رجوع"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-sky-400" />
                <span>ترقية وتطوير السيارة</span>
              </h1>
              <div className="text-[11px] text-slate-300 mt-0.5">
                جميع التعديلات تُحفظ مستقلاً لكل مركبة وتظهر فوراً أثناء السباق
              </div>
            </div>
          </div>

          {/* Vehicle Quick Switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchVehicle(-1)}
              className="glass-btn p-1.5 rounded-xl text-slate-200 cursor-pointer"
              aria-label="المركبة السابقة"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <select
              value={vehicleId}
              onChange={(e) => onSelectVehicle(e.target.value)}
              className="bg-slate-900/90 border border-slate-600/70 rounded-xl px-3 py-1.5 text-base sm:text-xs font-bold text-white outline-none focus:border-sky-400"
              aria-label="اختيار المركبة"
            >
              {VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => switchVehicle(1)}
              className="glass-btn p-1.5 rounded-xl text-slate-200 cursor-pointer"
              aria-label="المركبة التالية"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Balance & Drive CTA */}
          <div className="flex items-center gap-2.5">
            <div className="glass-hud rounded-xl px-3 py-1.5 text-left">
              <div className="text-[10px] text-slate-400">رصيدك</div>
              <div className="font-num text-sm sm:text-base font-extrabold text-emerald-300">
                ${save.cash.toLocaleString()}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDriveNow(vehicleId)}
              className="rounded-xl px-3.5 py-2 bg-gradient-to-l from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>ابدأ القيادة</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="glass-btn p-2 rounded-xl text-slate-300 cursor-pointer hidden sm:flex"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Diagram Grid: Physical Left (3 cards) | Center 3D Turntable | Physical Right (4 cards) */}
        <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-[minmax(285px,335px)_1fr_minmax(285px,335px)] gap-3 sm:gap-4 items-center" dir="ltr">
          {/* Desktop Decorative Blueprint Hairline Connectors */}
          <svg
            className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full z-0 opacity-45"
            viewBox="0 0 1200 620"
            preserveAspectRatio="none"
          >
            <polyline points="295,120 390,120 455,215" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
            <polyline points="295,310 385,310 420,315" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
            <polyline points="295,500 395,500 455,415" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
            <polyline points="905,95 815,95 745,195" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
            <polyline points="905,240 825,240 775,280" fill="none" stroke="#fb923c" strokeWidth="1.2" />
            <polyline points="905,390 815,390 765,365" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
            <polyline points="905,530 810,530 745,425" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
          </svg>

          {/* CENTER COLUMN (shows FIRST on mobile for immediate 3D wow factor!) */}
          <div className="order-1 lg:order-2 relative z-10 flex flex-col items-center justify-center">
            <div className="mb-1 text-center" dir="rtl">
              <div className="text-sm font-extrabold text-sky-200">{spec.name}</div>
              <div className="text-[11px] text-slate-400">
                {effective.maxSpeedKmh} كم/س · {upgrades.paintFinish === 'carbon' ? 'كاربون فايبر' : upgrades.paintFinish === 'matte' ? 'طلاء مطفي' : 'طلاء لامع'}
              </div>
            </div>
            <TurntableShowroom vehicleId={vehicleId} upgrades={upgrades} />
          </div>

          {/* LEFT COLUMN (3 Cards matching diagram left side: Engine, Transmission, Nitro) */}
          <div className="order-2 lg:order-1 relative z-10 flex flex-col gap-3" dir="rtl">
            {/* 1. المحرك والماطور */}
            <section className="glass-panel rounded-2xl p-3.5 border border-slate-600/50 hover:border-sky-400/60 transition flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  <Cog className="w-4 h-4 text-sky-400" />
                  <span>المحرك والماطور</span>
                </h2>
                <span className="font-num text-xs font-bold text-sky-300">LVL {upgrades.engine}/5</span>
              </div>
              <div className="flex items-center gap-2.5">
                <PartThumb
                  partKey="engine"
                  fallback={<Cog className="w-7 h-7 text-sky-400" />}
                  className="w-16 h-14"
                />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="text-slate-300 font-semibold">القوة</span>
                    <span className="font-num text-sky-300 text-[10px]">+HP</span>
                    <StarRow level={Math.min(5, Math.max(1, upgrades.engine + 1) - (upgrades.engine === 0 ? 1 : 0))} />
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span className="text-slate-300 font-semibold">التسارع</span>
                    <span className="font-num text-amber-300 text-[10px]">+Acceleration</span>
                    <StarRow level={upgrades.engine} activeColor="text-sky-400 fill-sky-400" />
                  </div>
                </div>
              </div>
              {renderUpgradeBtn('engine', 'ترقية المحرك')}
            </section>

            {/* 2. السرعة وناقل الحركة */}
            <section className="glass-panel rounded-2xl p-3.5 border border-slate-600/50 hover:border-sky-400/60 transition flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-emerald-400" />
                  <span>السرعة وناقل الحركة</span>
                </h2>
                <span className="font-num text-xs font-bold text-emerald-300">LVL {upgrades.transmission}/5</span>
              </div>
              <div className="flex items-center gap-2.5">
                <PartThumb
                  partKey="gearbox"
                  fallback={<Gauge className="w-7 h-7 text-emerald-400" />}
                  className="w-20 h-14"
                />
                <div className="flex-1 flex flex-col gap-1">
                  <div className="text-[11px] text-slate-300">السرعة القصوى</div>
                  <div className="font-num text-lg font-extrabold text-white leading-none">
                    {effective.maxSpeedKmh}{' '}
                    <span className="text-[11px] font-semibold text-sky-300">كم/س</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    ناقل حركة: <span className="font-num text-slate-200">{Math.min(8, 6 + Math.floor(upgrades.transmission / 2))} سرعات</span>
                  </div>
                </div>
              </div>
              {renderUpgradeBtn('transmission', 'ترقية الجير والسرعة')}
            </section>

            {/* 3. النيترو والتيربو */}
            <section className="glass-panel rounded-2xl p-3.5 border border-slate-600/50 hover:border-sky-400/60 transition flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>النيترو والتيربو</span>
                </h2>
                <span className="font-num text-xs font-bold text-orange-300">LVL {upgrades.nitro}/5</span>
              </div>
              <div className="flex items-center gap-2.5">
                <PartThumb
                  partKey="nitro"
                  fallback={<Flame className="w-7 h-7 text-orange-400" />}
                  className="w-20 h-14"
                />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300 font-semibold">قوة النيترو</span>
                    <span className="font-num text-orange-300 text-[10px]">+Nitro Boost</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-orange-400 to-sky-400 transition-[width] duration-300"
                      style={{ width: `${effective.nitro}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400">
                    إعادة التعبئة: <span className="font-num text-emerald-300">+{upgrades.nitro * 12}%</span>
                  </div>
                </div>
              </div>
              {renderUpgradeBtn('nitro', 'ترقية التيربو والنيترو')}
            </section>
          </div>

          {/* RIGHT COLUMN (4 Cards matching diagram right side: Tires, Colors, Brakes/Suspension, Aero) */}
          <div className="order-3 lg:order-3 relative z-10 flex flex-col gap-2.5" dir="rtl">
            {/* 4. الإطارات والجنوط */}
            <section className="glass-panel rounded-2xl p-3 border border-slate-600/50 hover:border-sky-400/60 transition flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  <Disc className="w-4 h-4 text-sky-400" />
                  <span>الإطارات والجنوط</span>
                </h2>
                <span className="font-num text-[11px] font-bold text-emerald-300">+Grip · +Handling</span>
              </div>
              <div className="flex items-center gap-2">
                <PartThumb
                  partKey="tires"
                  fallback={<Disc className="w-6 h-6 text-slate-300" />}
                  className="w-24 h-11"
                />
                <div className="flex-1 text-[10px] text-slate-300 leading-relaxed">
                  {isTwoWheeler
                    ? 'ترقية التماسك والانسيابية للدراجة'
                    : 'تغيير شكل الإطارات والجنوط فوراً على المجسم 3D'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {WHEEL_STYLES.map((w) => {
                  const active = (upgrades.wheelStyle ?? 'sport') === w.id;
                  const locked = !active && w.price > 0 && save.cash < w.price;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={locked}
                      onClick={() => handleWheelSelect(w.id, w.price)}
                      className={`rounded-xl px-2 py-1.5 text-[11px] font-bold border transition text-right cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                          : 'bg-slate-900/65 border-slate-700/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate">{w.label}</span>
                        {!active && w.price > 0 && (
                          <span className="font-num text-[10px] text-amber-300">${w.price}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              {renderUpgradeBtn('handling', 'ترقية التماسك')}
            </section>

            {/* 5. الألوان والطلاء */}
            <section className="glass-panel rounded-2xl p-3 border border-slate-600/50 hover:border-sky-400/60 transition flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-amber-400" />
                  <span>الألوان والطلاء</span>
                </h2>
                <button
                  type="button"
                  onClick={() => handlePaintColor(undefined)}
                  className="text-[10px] text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  title="استعادة اللون الأصلي"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>الأصلي</span>
                </button>
              </div>

              {/* 7 Paint Swatches matching attached diagram */}
              <div className="flex items-center justify-between gap-1.5">
                {PAINT_COLORS.map((c) => {
                  const active = (upgrades.paintColor ?? spec.bodyColor).toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handlePaintColor(c.hex)}
                      aria-label={c.label}
                      title={c.label}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-2 transition cursor-pointer ${
                        active
                          ? 'border-white scale-110 shadow-[0_0_12px_rgba(56,189,248,0.65)]'
                          : 'border-slate-700/80 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>

              {/* Paint Finish Segmented Buttons */}
              <div className="grid grid-cols-3 gap-1.5">
                {PAINT_FINISHES.map((f) => {
                  const active = (upgrades.paintFinish ?? (spec.id === 'range_rover' ? 'matte' : 'glossy')) === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => handleFinish(f.id)}
                      className={`rounded-xl py-1.5 px-1 text-[11px] font-bold border transition whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-amber-500/22 border-amber-400 text-amber-200'
                          : 'bg-slate-900/65 border-slate-700/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 6. الفرامل والتعليق */}
            <section className="glass-panel rounded-2xl p-3 border border-slate-600/50 hover:border-sky-400/60 transition flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-rose-400" />
                  <span>الفرامل والتعليق</span>
                </h2>
                <span className="font-num text-[10px] font-bold text-rose-300">+Braking · +Stability</span>
              </div>
              <div className="flex items-center gap-2">
                <PartThumb
                  partKey="brakes"
                  fallback={<ShieldCheck className="w-6 h-6 text-rose-400" />}
                  className="w-20 h-11"
                />
                <div className="flex-1">
                  <div className="text-[10px] text-slate-400 mb-1">ارتفاع السيارة</div>
                  <div className="grid grid-cols-3 gap-1">
                    {RIDE_HEIGHTS.map((rh) => {
                      const active = (upgrades.rideHeight ?? 'normal') === rh.id;
                      return (
                        <button
                          key={rh.id}
                          type="button"
                          onClick={() => handleRideHeight(rh.id)}
                          className={`rounded-lg py-1 text-[10px] font-bold border transition cursor-pointer ${
                            active
                              ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                              : 'bg-slate-900/65 border-slate-700/70 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {rh.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              {renderUpgradeBtn('brakes', 'ترقية الفرامل والتعليق')}
            </section>

            {/* 7. الجناح والانسيابية */}
            <section className="glass-panel rounded-2xl p-3 border border-slate-600/50 hover:border-sky-400/60 transition flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-cyan-300" />
                  <span>الجناح والانسيابية</span>
                </h2>
                <span className="font-num text-[10px] font-bold text-cyan-300">+Downforce</span>
              </div>
              <div className="flex items-center gap-2">
                <PartThumb
                  partKey="aero"
                  fallback={<Wind className="w-6 h-6 text-cyan-300" />}
                  className="w-20 h-10"
                />
                <div className="flex-1 text-[10px] text-slate-300">
                  {isTwoWheeler ? 'تحسين الانسيابية الهوائية' : 'تركيب جناح خلفي ومشتت هواء أمامي'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {AERO_STYLES.map((a) => {
                  const active = (upgrades.aeroStyle ?? 'none') === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => handleAeroStyle(a.id)}
                      className={`rounded-lg py-1 px-1.5 text-[10px] font-bold border transition truncate cursor-pointer ${
                        active
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                          : 'bg-slate-900/65 border-slate-700/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {a.label.split(' ')[0]} {a.id === 'gt' ? 'GT' : a.id === 'pro' ? 'Pro' : ''}
                    </button>
                  );
                })}
              </div>
              {renderUpgradeBtn('aero', 'ترقية الانسيابية')}
            </section>
          </div>
        </div>

        {/* Bottom Persistent 4 Live Stat Bars matching Diagram Bottom Footer */}
        <footer className="glass-panel rounded-2xl px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 items-center">
          <StatFooterBar label="السرعة القصوى" value={effective.speed} color="#38bdf8" />
          <StatFooterBar label="التسارع" value={effective.accel} color="#f59e0b" />
          <StatFooterBar label="التحكم" value={effective.handling} color="#34d399" />
          <StatFooterBar
            label="النيترو"
            value={effective.nitro}
            color="#fb923c"
            icon={<Sparkles className="w-3.5 h-3.5 text-orange-400" />}
          />
        </footer>
      </div>
    </div>
  );
};

const StatFooterBar: React.FC<{
  label: string;
  value: number;
  color: string;
  icon?: React.ReactNode;
}> = ({ label, value, color, icon }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="font-bold text-slate-100 flex items-center gap-1">
        {icon}
        {label}
      </span>
      <span className="font-num font-extrabold text-white">{value}</span>
    </div>
    <div className="h-2.5 rounded-full bg-slate-900/90 border border-slate-700/70 overflow-hidden p-0.5">
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{
          width: `${Math.min(100, Math.max(8, value))}%`,
          backgroundColor: color,
          boxShadow: `0 0 10px ${color}66`,
        }}
      />
    </div>
  </div>
);

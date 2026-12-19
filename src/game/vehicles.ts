import * as THREE from 'three';
import type { VehicleSpec } from './types';

export interface VehicleRig {
  root: THREE.Group;
  /** Group that tilts left/right (car body roll OR moto/bicycle cornering lean) */
  leanGroup: THREE.Group;
  /** Inner body group for longitudinal pitch (braking/nitro squat) */
  bodyGroup: THREE.Group;
  paintMaterial: THREE.MeshPhysicalMaterial;
  accentMaterial: THREE.MeshStandardMaterial;
  caliperMaterial: THREE.MeshStandardMaterial;
  brakeLightMaterial: THREE.MeshStandardMaterial;
  wheels: THREE.Object3D[];
  frontPivots: THREE.Object3D[];
  /** Optional bicycle crankset pivot for pedaling rotation */
  crankPivot: THREE.Object3D | null;
  flameLeft: THREE.Mesh | null;
  flameRight: THREE.Mesh | null;
  flameInnerLeft: THREE.Mesh | null;
  flameInnerRight: THREE.Mesh | null;
  nitroGlow: THREE.PointLight | null;
  dispose: () => void;
}

export const VEHICLE_SPECS: VehicleSpec[] = [
  {
    id: 'bmw_m8',
    name: 'BMW M8 Competition',
    subtitle: 'سيارة BMW رياضية زرقاء بسرعة عالية وتحكم متوازن',
    category: 'car',
    imageUrl: '/assets/aistudio/IMG_0314_1619be26.png',
    fallbackImageUrl: '/assets/vehicles/bmw.webp',
    chromaTolerance: 36,
    price: 0,
    bodyColor: '#0e74bc',
    accentColor: '#38bdf8',
    caliperColor: '#1d4ed8',
    maxSpeedKmh: 305,
    acceleration: 1.12,
    handling: 1.08,
    nitroPower: 1.08,
    brakePower: 1.08,
    durability: 1.0,
    offroadBonus: 0.0,
    leanAngleMax: 0.065,
    hasExhaustFlames: true,
    stats: { speed: 84, accel: 82, handling: 86, nitro: 80, durability: 76 },
  },
  {
    id: 'mercedes_gt',
    name: 'Mercedes-AMG GT R',
    subtitle: 'سيارة مرسيدس رياضية فضية بثبات ودريفت ممتاز',
    category: 'car',
    imageUrl: '/assets/aistudio/IMG_0315_96c7da18.png',
    fallbackImageUrl: '/assets/vehicles/mercedes.webp',
    chromaTolerance: 42,
    price: 0,
    bodyColor: '#b8c0c8',
    accentColor: '#e2e8f0',
    caliperColor: '#b91c1c',
    maxSpeedKmh: 318,
    acceleration: 1.15,
    handling: 1.16,
    nitroPower: 1.1,
    brakePower: 1.14,
    durability: 1.05,
    offroadBonus: 0.04,
    leanAngleMax: 0.055,
    hasExhaustFlames: true,
    stats: { speed: 87, accel: 85, handling: 93, nitro: 82, durability: 80 },
  },
  {
    id: 'lamborghini_revuelto',
    name: 'Lamborghini Revuelto',
    subtitle: 'لامبورغيني صفراء بجناح خلفي — أسرع سيارة وأقوى تسارع',
    category: 'car',
    imageUrl: '/assets/aistudio/IMG_0316_ed0df329.png',
    fallbackImageUrl: '/assets/vehicles/lamborghini.webp',
    chromaTolerance: 36,
    price: 0,
    bodyColor: '#e5b80b',
    accentColor: '#fde047',
    caliperColor: '#facc15',
    maxSpeedKmh: 356,
    acceleration: 1.38,
    handling: 1.18,
    nitroPower: 1.34,
    brakePower: 1.24,
    durability: 0.92,
    offroadBonus: 0.0,
    leanAngleMax: 0.045,
    hasExhaustFlames: true,
    stats: { speed: 99, accel: 99, handling: 90, nitro: 98, durability: 68 },
  },
  {
    id: 'audi_r8',
    name: 'Audi R8 V10',
    subtitle: 'أودي R8 حمراء بتسارع ناري وانسيابية عالية',
    category: 'car',
    imageUrl: '/assets/aistudio/IMG_0317_92c6a088.png',
    fallbackImageUrl: '/assets/vehicles/audi.webp',
    chromaTolerance: 44,
    price: 0,
    bodyColor: '#c82028',
    accentColor: '#f87171',
    caliperColor: '#dc2626',
    maxSpeedKmh: 332,
    acceleration: 1.26,
    handling: 1.14,
    nitroPower: 1.22,
    brakePower: 1.18,
    durability: 0.98,
    offroadBonus: 0.04,
    leanAngleMax: 0.05,
    hasExhaustFlames: true,
    stats: { speed: 92, accel: 94, handling: 88, nitro: 92, durability: 74 },
  },
  {
    id: 'range_rover',
    name: 'Range Rover Matte SUV',
    subtitle: 'رينج روفر سوداء مطفية بقوة تصادم وتحمل عالية للطرق الوعرة',
    category: 'suv',
    imageUrl: '/assets/aistudio/IMG_0318_5c98b6d8.png',
    fallbackImageUrl: '/assets/vehicles/rangerover.webp',
    chromaTolerance: 36,
    price: 0,
    bodyColor: '#1f2328',
    accentColor: '#64748b',
    caliperColor: '#475569',
    maxSpeedKmh: 245,
    acceleration: 0.94,
    handling: 0.92,
    nitroPower: 0.96,
    brakePower: 1.05,
    durability: 1.65,
    offroadBonus: 0.28,
    leanAngleMax: 0.085,
    hasExhaustFlames: true,
    stats: { speed: 68, accel: 66, handling: 68, nitro: 70, durability: 99 },
  },
  {
    id: 'race_moto',
    name: 'Superbike V4 Green',
    subtitle: 'موتوسيكل سباق أخضر وأسود برشاقة فائقة وميلان واقعي',
    category: 'moto',
    imageUrl: '/assets/aistudio/IMG_0319_41fc2d93.png',
    fallbackImageUrl: '/assets/vehicles/moto.webp',
    chromaTolerance: 38,
    price: 0,
    bodyColor: '#156a3b',
    accentColor: '#4ade80',
    caliperColor: '#22c55e',
    maxSpeedKmh: 315,
    acceleration: 1.32,
    handling: 1.34,
    nitroPower: 1.2,
    brakePower: 1.22,
    durability: 0.62,
    offroadBonus: 0.02,
    leanAngleMax: 0.62,
    hasExhaustFlames: true,
    stats: { speed: 88, accel: 96, handling: 98, nitro: 90, durability: 42 },
  },
  {
    id: 'road_bike',
    name: 'Aero Road Bicycle',
    subtitle: 'دراجة هوائية زرقاء وبيضاء ببدالة وسرعة خفيفة وتأرجح واقعي',
    category: 'bicycle',
    imageUrl: '/assets/aistudio/IMG_0320_7d951e0d.png',
    fallbackImageUrl: '/assets/vehicles/bicycle.webp',
    chromaTolerance: 36,
    price: 0,
    bodyColor: '#1458b3',
    accentColor: '#f8fafc',
    caliperColor: '#0f172a',
    maxSpeedKmh: 76,
    acceleration: 0.72,
    handling: 1.42,
    nitroPower: 0.8,
    brakePower: 1.25,
    durability: 0.4,
    offroadBonus: 0.06,
    leanAngleMax: 0.42,
    hasExhaustFlames: false,
    stats: { speed: 24, accel: 48, handling: 96, nitro: 42, durability: 26 },
  },
];

type TrackFn = <T extends { dispose: () => void }>(obj: T) => T;

function createTracker() {
  const disposables: { dispose: () => void }[] = [];
  const track: TrackFn = (obj) => {
    disposables.push(obj);
    return obj;
  };
  return { track, disposeAll: () => disposables.forEach((d) => d.dispose()) };
}

function attachContactShadow(
  parent: THREE.Group,
  shadowTex: THREE.CanvasTexture,
  track: TrackFn,
  w: number,
  l: number,
  opacity = 0.62,
): void {
  const geo = track(new THREE.PlaneGeometry(w, l));
  geo.rotateX(-Math.PI / 2);
  const mat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.03;
  parent.add(mesh);
}

function createExhaustFlames(
  bodyGroup: THREE.Group,
  track: TrackFn,
  positions: [number, number, number][],
  scale = 1,
) {
  const flameOuterGeo = track(new THREE.ConeGeometry(0.12 * scale, 1.35 * scale, 10));
  flameOuterGeo.rotateX(Math.PI / 2);
  flameOuterGeo.translate(0, 0, 0.68 * scale);
  const flameOuterMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );

  const flameInnerGeo = track(new THREE.ConeGeometry(0.075 * scale, 0.85 * scale, 10));
  flameInnerGeo.rotateX(Math.PI / 2);
  flameInnerGeo.translate(0, 0, 0.42 * scale);
  const flameInnerMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );

  const flameLeft = new THREE.Mesh(flameOuterGeo, flameOuterMat);
  flameLeft.position.set(...positions[0]);
  flameLeft.visible = false;
  const flameInnerLeft = new THREE.Mesh(flameInnerGeo, flameInnerMat);
  flameInnerLeft.position.set(...positions[0]);
  flameInnerLeft.visible = false;
  bodyGroup.add(flameLeft, flameInnerLeft);

  let flameRight: THREE.Mesh | null = null;
  let flameInnerRight: THREE.Mesh | null = null;
  if (positions[1]) {
    flameRight = new THREE.Mesh(flameOuterGeo, flameOuterMat);
    flameRight.position.set(...positions[1]);
    flameRight.visible = false;
    flameInnerRight = new THREE.Mesh(flameInnerGeo, flameInnerMat);
    flameInnerRight.position.set(...positions[1]);
    flameInnerRight.visible = false;
    bodyGroup.add(flameRight, flameInnerRight);
  }

  const nitroGlow = new THREE.PointLight(0x38bdf8, 0, 9);
  nitroGlow.position.set(0, 0.55, positions[0][2] + 0.6);
  bodyGroup.add(nitroGlow);

  return { flameLeft, flameRight, flameInnerLeft, flameInnerRight, nitroGlow };
}

function addCarWheels(
  bodyGroup: THREE.Group,
  track: TrackFn,
  caliperMat: THREE.Material,
  radius: number,
  width: number,
  trackHalfX: number,
  frontZ: number,
  rearZ: number,
  rimColorHex = 0x525d6c,
  spokes = 5,
) {
  const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x12151c, roughness: 0.88, metalness: 0.06 }));
  const rimMat = track(new THREE.MeshStandardMaterial({ color: rimColorHex, roughness: 0.22, metalness: 0.9 }));
  const tireGeo = track(new THREE.CylinderGeometry(radius, radius, width, 22));
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = track(new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.02, 16));
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = track(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width + 0.04, 12));
  hubGeo.rotateZ(Math.PI / 2);
  const spokeGeo = track(new THREE.BoxGeometry(width + 0.03, radius * 0.11, radius * 1.24));
  const caliperGeo = track(new THREE.BoxGeometry(0.14, radius * 0.44, radius * 0.38));

  const wheels: THREE.Object3D[] = [];
  const frontPivots: THREE.Object3D[] = [];

  const positions: { x: number; z: number; front: boolean }[] = [
    { x: -trackHalfX, z: frontZ, front: true },
    { x: trackHalfX, z: frontZ, front: true },
    { x: -trackHalfX, z: rearZ, front: false },
    { x: trackHalfX, z: rearZ, front: false },
  ];

  for (const wp of positions) {
    const pivot = new THREE.Group();
    pivot.position.set(wp.x, radius, wp.z);
    bodyGroup.add(pivot);
    if (wp.front) frontPivots.push(pivot);

    const spin = new THREE.Group();
    pivot.add(spin);
    wheels.push(spin);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    const hub = new THREE.Mesh(hubGeo, rimMat);
    spin.add(tire, rim, hub);
    for (let s = 0; s < spokes; s++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.rotation.x = (s * Math.PI) / spokes;
      spin.add(sp);
    }

    const caliper = new THREE.Mesh(caliperGeo, caliperMat);
    caliper.position.set(wp.x > 0 ? -0.04 : 0.04, radius * 0.12, radius * 0.42);
    pivot.add(caliper);
  }
  return { wheels, frontPivots };
}

function buildStandardMats(spec: VehicleSpec, track: TrackFn, paintOverrides?: { metalness?: number; roughness?: number; clearcoat?: number }) {
  const paintMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.bodyColor),
      metalness: paintOverrides?.metalness ?? 0.72,
      roughness: paintOverrides?.roughness ?? 0.2,
      clearcoat: paintOverrides?.clearcoat ?? 1.0,
      clearcoatRoughness: paintOverrides?.clearcoat === 0 ? 0.8 : 0.08,
    }),
  );
  const accentMaterial = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.accentColor),
      metalness: 0.45,
      roughness: 0.3,
    }),
  );
  const caliperMaterial = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.caliperColor),
      metalness: 0.35,
      roughness: 0.32,
    }),
  );
  const brakeLightMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xef4444,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
  );
  const carbonMat = track(new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.52, metalness: 0.35 }));
  const glossBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x090d14, roughness: 0.18, metalness: 0.65 }));
  const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.12, metalness: 0.96 }));
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b1626,
      metalness: 0.18,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.84,
    }),
  );
  const drlWhiteMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe0f2fe, emissiveIntensity: 2.5, roughness: 0.12 }),
  );
  const drlBlueMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x60a5fa, emissiveIntensity: 2.4, roughness: 0.12 }),
  );
  return {
    paintMaterial,
    accentMaterial,
    caliperMaterial,
    brakeLightMaterial,
    carbonMat,
    glossBlackMat,
    chromeMat,
    glassMat,
    drlWhiteMat,
    drlBlueMat,
  };
}

/**
 * 1. BMW M8 Competition (Blue Coupe, iconic double kidney grille, carbon roof)
 */
function buildBmwM8(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  const { track, disposeAll } = createTracker();
  const root = new THREE.Group();
  const leanGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(leanGroup);
  leanGroup.add(bodyGroup);
  const m = buildStandardMats(spec, track, { metalness: 0.78, roughness: 0.18, clearcoat: 1.0 });

  attachContactShadow(root, shadowTex, track, 3.4, 6.2);

  const profile = new THREE.Shape();
  profile.moveTo(-2.3, 0.28);
  profile.lineTo(-2.34, 0.66);
  profile.lineTo(-1.95, 0.8);
  profile.lineTo(-0.85, 0.9);
  profile.lineTo(-0.18, 1.32);
  profile.lineTo(0.95, 1.3);
  profile.lineTo(1.75, 0.94);
  profile.lineTo(2.26, 0.88);
  profile.lineTo(2.32, 0.44);
  profile.lineTo(2.1, 0.28);
  profile.closePath();

  const bodyGeo = track(new THREE.ExtrudeGeometry(profile, { depth: 1.84, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 3 }));
  bodyGeo.center();
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, m.paintMaterial);
  bodyMesh.position.y = 0.78;
  bodyMesh.castShadow = true;
  bodyGroup.add(bodyMesh);

  // Dark carbon roof cap
  const roof = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.06, 1.35)), m.carbonMat);
  roof.position.set(0, 1.39, 0.34);
  bodyGroup.add(roof);

  // Lower splitter & side skirts
  const skirt = new THREE.Mesh(track(new THREE.BoxGeometry(2.08, 0.12, 4.72)), m.carbonMat);
  skirt.position.set(0, 0.28, 0);
  bodyGroup.add(skirt);

  // Iconic BMW Double Kidney Black Grille
  const kidneyGeo = track(new THREE.BoxGeometry(0.46, 0.24, 0.1));
  const kL = new THREE.Mesh(kidneyGeo, m.glossBlackMat);
  kL.position.set(-0.27, 0.6, -2.36);
  const kR = new THREE.Mesh(kidneyGeo, m.glossBlackMat);
  kR.position.set(0.27, 0.6, -2.36);
  bodyGroup.add(kL, kR);

  // Sharp lower bumper intakes
  const intGeo = track(new THREE.BoxGeometry(0.42, 0.18, 0.1));
  const iL = new THREE.Mesh(intGeo, m.glossBlackMat);
  iL.position.set(-0.7, 0.4, -2.34);
  const iR = new THREE.Mesh(intGeo, m.glossBlackMat);
  iR.position.set(0.7, 0.4, -2.34);
  bodyGroup.add(iL, iR);

  // Tinted coupe greenhouse & windshield
  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(1.58, 0.44, 1.98)), m.glassMat);
  canopy.position.set(0, 1.13, 0.24);
  bodyGroup.add(canopy);
  const ws = new THREE.Mesh(track(new THREE.PlaneGeometry(1.5, 0.72)), m.glassMat);
  ws.position.set(0, 1.12, -0.78);
  ws.rotation.x = -Math.PI / 3.1;
  bodyGroup.add(ws);

  // Angel-eye blue-white LED headlights
  const hlGeo = track(new THREE.BoxGeometry(0.44, 0.09, 0.14));
  const hlL = new THREE.Mesh(hlGeo, m.drlBlueMat);
  hlL.position.set(-0.74, 0.69, -2.31);
  const hlR = new THREE.Mesh(hlGeo, m.drlBlueMat);
  hlR.position.set(0.74, 0.69, -2.31);
  bodyGroup.add(hlL, hlR);

  // L-shaped red taillights & subtle lip spoiler
  const tlGeo = track(new THREE.BoxGeometry(0.58, 0.1, 0.09));
  const tlL = new THREE.Mesh(tlGeo, m.brakeLightMaterial);
  tlL.position.set(-0.62, 0.8, 2.34);
  const tlR = new THREE.Mesh(tlGeo, m.brakeLightMaterial);
  tlR.position.set(0.62, 0.8, 2.34);
  const lip = new THREE.Mesh(track(new THREE.BoxGeometry(1.76, 0.08, 0.2)), m.carbonMat);
  lip.position.set(0, 0.99, 2.2);
  bodyGroup.add(tlL, tlR, lip);

  // Quad chrome exhausts + flames
  const exGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 12));
  exGeo.rotateX(Math.PI / 2);
  [-0.64, -0.44, 0.44, 0.64].forEach((ex) => {
    const p = new THREE.Mesh(exGeo, m.chromeMat);
    p.position.set(ex, 0.34, 2.34);
    bodyGroup.add(p);
  });

  const mirrors = [-1.08, 1.08].map((mx) => {
    const mir = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.1, 0.16)), m.paintMaterial);
    mir.position.set(mx, 0.97, -0.58);
    return mir;
  });
  bodyGroup.add(...mirrors);

  const { wheels, frontPivots } = addCarWheels(bodyGroup, track, m.caliperMaterial, 0.38, 0.28, 0.98, -1.42, 1.42, 0x3b4252, 6);
  const flames = createExhaustFlames(bodyGroup, track, [[-0.54, 0.34, 2.38], [0.54, 0.34, 2.38]], 1.0);

  return {
    root,
    leanGroup,
    bodyGroup,
    paintMaterial: m.paintMaterial,
    accentMaterial: m.accentMaterial,
    caliperMaterial: m.caliperMaterial,
    brakeLightMaterial: m.brakeLightMaterial,
    wheels,
    frontPivots,
    crankPivot: null,
    ...flames,
    dispose: disposeAll,
  };
}

/**
 * 2. Mercedes-AMG GT R (Silver long-hood coupe, Panamericana vertical slatted grille)
 */
function buildMercedesGt(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  const { track, disposeAll } = createTracker();
  const root = new THREE.Group();
  const leanGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(leanGroup);
  leanGroup.add(bodyGroup);
  const m = buildStandardMats(spec, track, { metalness: 0.88, roughness: 0.16, clearcoat: 1.0 });

  attachContactShadow(root, shadowTex, track, 3.4, 6.1);

  // Classic long-hood cab-rearward AMG GT silhouette
  const profile = new THREE.Shape();
  profile.moveTo(-2.28, 0.28);
  profile.lineTo(-2.32, 0.62);
  profile.lineTo(-1.82, 0.78);
  profile.lineTo(-0.4, 0.86);
  profile.lineTo(0.28, 1.28);
  profile.lineTo(1.22, 1.25);
  profile.lineTo(1.98, 0.9);
  profile.lineTo(2.24, 0.78);
  profile.lineTo(2.26, 0.42);
  profile.lineTo(2.04, 0.28);
  profile.closePath();

  const bodyGeo = track(new THREE.ExtrudeGeometry(profile, { depth: 1.88, bevelEnabled: true, bevelThickness: 0.11, bevelSize: 0.08, bevelSegments: 3 }));
  bodyGeo.center();
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, m.paintMaterial);
  bodyMesh.position.y = 0.75;
  bodyMesh.castShadow = true;
  bodyGroup.add(bodyMesh);

  // Dark panoramic roof & lower trim
  const roof = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 0.06, 1.15)), m.glossBlackMat);
  roof.position.set(0, 1.34, 0.72);
  const skirt = new THREE.Mesh(track(new THREE.BoxGeometry(2.12, 0.12, 4.62)), m.carbonMat);
  skirt.position.set(0, 0.28, 0);
  bodyGroup.add(roof, skirt);

  // Iconic Panamericana vertical slatted grille + central silver star ring
  const grilleBg = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.28, 0.1)), m.glossBlackMat);
  grilleBg.position.set(0, 0.54, -2.35);
  bodyGroup.add(grilleBg);

  const slatGeo = track(new THREE.BoxGeometry(0.03, 0.25, 0.12));
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    const slat = new THREE.Mesh(slatGeo, m.chromeMat);
    slat.position.set(i * 0.12, 0.54, -2.36);
    bodyGroup.add(slat);
  }
  const starRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.11, 0.022, 8, 20)), m.chromeMat);
  starRing.position.set(0, 0.54, -2.41);
  bodyGroup.add(starRing);

  // Rearward coupe canopy
  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.42, 1.56)), m.glassMat);
  canopy.position.set(0, 1.09, 0.66);
  bodyGroup.add(canopy);

  // Swept white DRL headlights
  const hlGeo = track(new THREE.BoxGeometry(0.42, 0.1, 0.14));
  const hlL = new THREE.Mesh(hlGeo, m.drlWhiteMat);
  hlL.position.set(-0.78, 0.66, -2.26);
  hlL.rotation.y = 0.22;
  const hlR = new THREE.Mesh(hlGeo, m.drlWhiteMat);
  hlR.position.set(0.78, 0.66, -2.26);
  hlR.rotation.y = -0.22;
  bodyGroup.add(hlL, hlR);

  // Slim wide AMG taillight bar
  const tl = new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.08, 0.08)), m.brakeLightMaterial);
  tl.position.set(0, 0.74, 2.28);
  bodyGroup.add(tl);

  const { wheels, frontPivots } = addCarWheels(bodyGroup, track, m.caliperMaterial, 0.39, 0.3, 1.0, -1.4, 1.38, 0x8b95a5, 5);
  const flames = createExhaustFlames(bodyGroup, track, [[-0.5, 0.34, 2.34], [0.5, 0.34, 2.34]], 1.0);

  return {
    root,
    leanGroup,
    bodyGroup,
    paintMaterial: m.paintMaterial,
    accentMaterial: m.accentMaterial,
    caliperMaterial: m.caliperMaterial,
    brakeLightMaterial: m.brakeLightMaterial,
    wheels,
    frontPivots,
    crankPivot: null,
    ...flames,
    dispose: disposeAll,
  };
}

/**
 * 3. Lamborghini Revuelto (Yellow wedge hypercar, Y-LEDs, carbon intakes, rear wing)
 */
function buildLamborghiniRevuelto(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  const { track, disposeAll } = createTracker();
  const root = new THREE.Group();
  const leanGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(leanGroup);
  leanGroup.add(bodyGroup);
  const m = buildStandardMats(spec, track, { metalness: 0.68, roughness: 0.16, clearcoat: 1.0 });

  attachContactShadow(root, shadowTex, track, 3.6, 6.4);

  // Sharp low wedge hypercar profile
  const profile = new THREE.Shape();
  profile.moveTo(-2.36, 0.22);
  profile.lineTo(-2.42, 0.42);
  profile.lineTo(-1.68, 0.7);
  profile.lineTo(-0.35, 1.12);
  profile.lineTo(0.82, 1.12);
  profile.lineTo(1.78, 0.86);
  profile.lineTo(2.3, 0.82);
  profile.lineTo(2.34, 0.36);
  profile.lineTo(2.12, 0.22);
  profile.closePath();

  const bodyGeo = track(new THREE.ExtrudeGeometry(profile, { depth: 2.0, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 2 }));
  bodyGeo.center();
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, m.paintMaterial);
  bodyMesh.position.y = 0.66;
  bodyMesh.castShadow = true;
  bodyGroup.add(bodyMesh);

  // Aggressive carbon splitter & skirts
  const lower = new THREE.Mesh(track(new THREE.BoxGeometry(2.22, 0.11, 4.86)), m.carbonMat);
  lower.position.set(0, 0.24, 0);
  bodyGroup.add(lower);

  // Deep front black aero nose cavity
  const noseCut = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.22, 0.14)), m.glossBlackMat);
  noseCut.position.set(0, 0.36, -2.4);
  bodyGroup.add(noseCut);

  // Signature Y-shaped white LED headlights
  const yBar = track(new THREE.BoxGeometry(0.46, 0.06, 0.09));
  const yStem = track(new THREE.BoxGeometry(0.06, 0.24, 0.09));
  for (const side of [-1, 1]) {
    const h = new THREE.Mesh(yBar, m.drlWhiteMat);
    h.position.set(side * 0.78, 0.56, -2.38);
    h.rotation.z = side * 0.18;
    const v = new THREE.Mesh(yStem, m.drlWhiteMat);
    v.position.set(side * 0.64, 0.48, -2.4);
    v.rotation.z = side * -0.45;
    bodyGroup.add(h, v);
  }

  // Huge sculpted black side air intakes
  const intakeGeo = track(new THREE.BoxGeometry(0.18, 0.42, 0.96));
  const inL = new THREE.Mesh(intakeGeo, m.glossBlackMat);
  inL.position.set(-1.05, 0.64, 0.62);
  const inR = new THREE.Mesh(intakeGeo, m.glossBlackMat);
  inR.position.set(1.05, 0.64, 0.62);
  bodyGroup.add(inL, inR);

  // Sleek low cockpit glass & carbon mirrors
  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(1.64, 0.36, 1.9)), m.glassMat);
  canopy.position.set(0, 0.97, 0.12);
  bodyGroup.add(canopy);
  [-1.15, 1.15].forEach((mx) => {
    const mir = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.09, 0.18)), m.carbonMat);
    mir.position.set(mx, 0.86, -0.58);
    bodyGroup.add(mir);
  });

  // Active Carbon GT Rear Wing Spoiler
  const wing = new THREE.Mesh(track(new THREE.BoxGeometry(2.14, 0.07, 0.42)), m.carbonMat);
  wing.position.set(0, 1.28, 2.02);
  wing.rotation.x = 0.15;
  wing.castShadow = true;
  const stL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.38, 0.18)), m.carbonMat);
  stL.position.set(-0.62, 1.06, 1.98);
  const stR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.38, 0.18)), m.carbonMat);
  stR.position.set(0.62, 1.06, 1.98);
  bodyGroup.add(wing, stL, stR);

  // Rear taillights + high-mounted twin exhausts
  const tlL = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.08, 0.08)), m.brakeLightMaterial);
  tlL.position.set(-0.7, 0.72, 2.34);
  const tlR = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.08, 0.08)), m.brakeLightMaterial);
  tlR.position.set(0.7, 0.72, 2.34);
  bodyGroup.add(tlL, tlR);

  const { wheels, frontPivots } = addCarWheels(bodyGroup, track, m.caliperMaterial, 0.39, 0.32, 1.06, -1.46, 1.44, 0x262b33, 5);
  const flames = createExhaustFlames(bodyGroup, track, [[-0.28, 0.66, 2.38], [0.28, 0.66, 2.38]], 1.25);

  return {
    root,
    leanGroup,
    bodyGroup,
    paintMaterial: m.paintMaterial,
    accentMaterial: m.accentMaterial,
    caliperMaterial: m.caliperMaterial,
    brakeLightMaterial: m.brakeLightMaterial,
    wheels,
    frontPivots,
    crankPivot: null,
    ...flames,
    dispose: disposeAll,
  };
}

/**
 * 4. Audi R8 V10 (Red mid-engine coupe, wide honeycomb grille, carbon sideblade)
 */
function buildAudiR8(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  const { track, disposeAll } = createTracker();
  const root = new THREE.Group();
  const leanGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(leanGroup);
  leanGroup.add(bodyGroup);
  const m = buildStandardMats(spec, track, { metalness: 0.76, roughness: 0.17, clearcoat: 1.0 });

  attachContactShadow(root, shadowTex, track, 3.45, 6.1);

  const profile = new THREE.Shape();
  profile.moveTo(-2.22, 0.25);
  profile.lineTo(-2.26, 0.56);
  profile.lineTo(-1.74, 0.74);
  profile.lineTo(-0.56, 0.92);
  profile.lineTo(0.18, 1.22);
  profile.lineTo(1.12, 1.18);
  profile.lineTo(1.88, 0.88);
  profile.lineTo(2.2, 0.8);
  profile.lineTo(2.24, 0.4);
  profile.lineTo(2.04, 0.25);
  profile.closePath();

  const bodyGeo = track(new THREE.ExtrudeGeometry(profile, { depth: 1.94, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 3 }));
  bodyGeo.center();
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, m.paintMaterial);
  bodyMesh.position.y = 0.72;
  bodyMesh.castShadow = true;
  bodyGroup.add(bodyMesh);

  // Lower splitter
  const lower = new THREE.Mesh(track(new THREE.BoxGeometry(2.14, 0.11, 4.54)), m.carbonMat);
  lower.position.set(0, 0.26, 0);
  bodyGroup.add(lower);

  // Iconic Wide Black Honeycomb Singleframe Grille + 4 silver Audi rings
  const grille = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.28, 0.1)), m.glossBlackMat);
  grille.position.set(0, 0.46, -2.28);
  bodyGroup.add(grille);

  const ringGeo = track(new THREE.TorusGeometry(0.055, 0.012, 6, 14));
  [-0.12, -0.04, 0.04, 0.12].forEach((rx) => {
    const ring = new THREE.Mesh(ringGeo, m.chromeMat);
    ring.position.set(rx, 0.67, -2.27);
    ring.rotation.x = -0.35;
    bodyGroup.add(ring);
  });

  // Signature Carbon Sideblades behind doors
  const bladeGeo = track(new THREE.BoxGeometry(0.12, 0.48, 0.68));
  const blL = new THREE.Mesh(bladeGeo, m.carbonMat);
  blL.position.set(-1.02, 0.7, 0.72);
  const blR = new THREE.Mesh(bladeGeo, m.carbonMat);
  blR.position.set(1.02, 0.7, 0.72);
  bodyGroup.add(blL, blR);

  // Cockpit glass
  const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(1.58, 0.38, 1.88)), m.glassMat);
  canopy.position.set(0, 1.04, 0.18);
  bodyGroup.add(canopy);

  // Sharp white DRL headlights + carbon wing
  const hlGeo = track(new THREE.BoxGeometry(0.46, 0.08, 0.12));
  const hlL = new THREE.Mesh(hlGeo, m.drlWhiteMat);
  hlL.position.set(-0.74, 0.62, -2.24);
  const hlR = new THREE.Mesh(hlGeo, m.drlWhiteMat);
  hlR.position.set(0.74, 0.62, -2.24);
  bodyGroup.add(hlL, hlR);

  const wing = new THREE.Mesh(track(new THREE.BoxGeometry(1.88, 0.06, 0.34)), m.carbonMat);
  wing.position.set(0, 1.15, 1.98);
  const sL = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.28, 0.16)), m.carbonMat);
  sL.position.set(-0.56, 0.99, 1.94);
  const sR = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.28, 0.16)), m.carbonMat);
  sR.position.set(0.56, 0.99, 1.94);
  bodyGroup.add(wing, sL, sR);

  const tl = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.09, 0.08)), m.brakeLightMaterial);
  tl.position.set(0, 0.72, 2.26);
  bodyGroup.add(tl);

  const { wheels, frontPivots } = addCarWheels(bodyGroup, track, m.caliperMaterial, 0.38, 0.3, 1.02, -1.36, 1.36, 0x3b4252, 5);
  const flames = createExhaustFlames(bodyGroup, track, [[-0.56, 0.34, 2.3], [0.56, 0.34, 2.3]], 1.08);

  return {
    root,
    leanGroup,
    bodyGroup,
    paintMaterial: m.paintMaterial,
    accentMaterial: m.accentMaterial,
    caliperMaterial: m.caliperMaterial,
    brakeLightMaterial: m.brakeLightMaterial,
    wheels,
    frontPivots,
    crankPivot: null,
    ...flames,
    dispose: disposeAll,
  };
}

/**
 * 5. Range Rover Matte Black SUV (Tall commanding silhouette, matte finish, huge wheels)
 */
function buildRangeRover(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  const { track, disposeAll } = createTracker();
  const root = new THREE.Group();
  const leanGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(leanGroup);
  leanGroup.add(bodyGroup);
  // Matte black satin finish matching attached image!
  const m = buildStandardMats(spec, track, { metalness: 0.28, roughness: 0.62, clearcoat: 0.0 });

  attachContactShadow(root, shadowTex, track, 3.8, 6.7, 0.72);

  // Lower SUV armored chassis body
  const lowerBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.12, 0.86, 5.05)), m.paintMaterial);
  lowerBody.position.set(0, 0.9, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  bodyGroup.add(lowerBody);

  // High upright luxury tinted cabin greenhouse
  const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(1.94, 0.72, 3.2)), m.glassMat);
  cabin.position.set(0, 1.66, 0.56);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  // Flat satin roof slab + shark-fin antenna
  const roof = new THREE.Mesh(track(new THREE.BoxGeometry(1.98, 0.1, 3.26)), m.paintMaterial);
  roof.position.set(0, 2.04, 0.56);
  const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.14, 0.26)), m.glossBlackMat);
  fin.position.set(0, 2.14, 1.65);
  bodyGroup.add(roof, fin);

  // Characteristic vertical side fender gills
  const gillGeo = track(new THREE.BoxGeometry(0.06, 0.62, 0.16));
  const gillL = new THREE.Mesh(gillGeo, m.accentMaterial);
  gillL.position.set(-1.07, 0.96, -0.96);
  const gillR = new THREE.Mesh(gillGeo, m.accentMaterial);
  gillR.position.set(1.07, 0.96, -0.96);
  bodyGroup.add(gillL, gillR);

  // Horizontal black Range Rover front grille
  const grille = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.34, 0.1)), m.glossBlackMat);
  grille.position.set(0, 1.06, -2.53);
  bodyGroup.add(grille);

  const bumper = new THREE.Mesh(track(new THREE.BoxGeometry(2.14, 0.28, 0.14)), m.carbonMat);
  bumper.position.set(0, 0.62, -2.52);
  bodyGroup.add(bumper);

  // Signature crisp rectangular LED DRL headlights
  const hlGeo = track(new THREE.BoxGeometry(0.42, 0.16, 0.12));
  const hlL = new THREE.Mesh(hlGeo, m.drlWhiteMat);
  hlL.position.set(-0.82, 1.1, -2.52);
  const hlR = new THREE.Mesh(hlGeo, m.drlWhiteMat);
  hlR.position.set(0.82, 1.1, -2.52);
  bodyGroup.add(hlL, hlR);

  // Tall rear vertical Range Rover taillights
  const tlGeo = track(new THREE.BoxGeometry(0.14, 0.56, 0.08));
  const tlL = new THREE.Mesh(tlGeo, m.brakeLightMaterial);
  tlL.position.set(-0.92, 1.06, 2.53);
  const tlR = new THREE.Mesh(tlGeo, m.brakeLightMaterial);
  tlR.position.set(0.92, 1.06, 2.53);
  bodyGroup.add(tlL, tlR);

  // Side mirrors
  [-1.18, 1.18].forEach((mx) => {
    const mir = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.16, 0.2)), m.paintMaterial);
    mir.position.set(mx, 1.44, -0.78);
    bodyGroup.add(mir);
  });

  // Big commanding SUV wheels
  const { wheels, frontPivots } = addCarWheels(bodyGroup, track, m.caliperMaterial, 0.46, 0.34, 1.06, -1.62, 1.62, 0x2c323b, 6);
  const flames = createExhaustFlames(bodyGroup, track, [[-0.66, 0.48, 2.56], [0.66, 0.48, 2.56]], 0.92);

  return {
    root,
    leanGroup,
    bodyGroup,
    paintMaterial: m.paintMaterial,
    accentMaterial: m.accentMaterial,
    caliperMaterial: m.caliperMaterial,
    brakeLightMaterial: m.brakeLightMaterial,
    wheels,
    frontPivots,
    crankPivot: null,
    ...flames,
    dispose: disposeAll,
  };
}

/**
 * 6. Sport Motorcycle (Emerald Green & Carbon Panigale V4 style, gold forks, lean physics)
 */
function buildRaceMoto(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  const { track, disposeAll } = createTracker();
  const root = new THREE.Group();
  const leanGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  // Pivot leanGroup right at ground contact line so leaning feels super realistic!
  root.add(leanGroup);
  leanGroup.add(bodyGroup);
  const m = buildStandardMats(spec, track, { metalness: 0.72, roughness: 0.2, clearcoat: 1.0 });
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.92, roughness: 0.2 }));
  const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x111419, roughness: 0.86, metalness: 0.05 }));
  const rimMat = track(new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.3, metalness: 0.8 }));

  attachContactShadow(root, shadowTex, track, 1.7, 3.6, 0.56);

  const wheels: THREE.Object3D[] = [];
  const frontPivots: THREE.Object3D[] = [];

  // Rear fat sport tire & swingarm
  const rearTireGeo = track(new THREE.TorusGeometry(0.28, 0.095, 14, 24));
  rearTireGeo.rotateY(Math.PI / 2);
  const rearRimGeo = track(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 14));
  rearRimGeo.rotateZ(Math.PI / 2);
  const rearSpin = new THREE.Group();
  rearSpin.position.set(0, 0.36, 0.88);
  rearSpin.add(new THREE.Mesh(rearTireGeo, tireMat), new THREE.Mesh(rearRimGeo, rimMat));
  bodyGroup.add(rearSpin);
  wheels.push(rearSpin);

  // Front steering fork assembly (handlebars + gold USD forks + front wheel + green caliper)
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0.74, -0.58);
  bodyGroup.add(frontPivot);
  frontPivots.push(frontPivot);

  const forkGeo = track(new THREE.CylinderGeometry(0.028, 0.026, 0.62, 10));
  [-0.12, 0.12].forEach((fx) => {
    const fork = new THREE.Mesh(forkGeo, goldMat);
    fork.position.set(fx, -0.18, -0.16);
    fork.rotation.x = 0.42;
    frontPivot.add(fork);
  });

  // Carbon front fender
  const fender = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.07, 0.38)), m.carbonMat);
  fender.position.set(0, -0.06, -0.28);
  frontPivot.add(fender);

  // Clip-on handlebars
  const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.045, 0.05)), m.carbonMat);
  bar.position.set(0, 0.22, 0.06);
  frontPivot.add(bar);

  const frontSpin = new THREE.Group();
  frontSpin.position.set(0, -0.38, -0.3);
  const frontTireGeo = track(new THREE.TorusGeometry(0.27, 0.08, 14, 24));
  frontTireGeo.rotateY(Math.PI / 2);
  const frontRim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.21, 0.11, 14)).rotateZ(Math.PI / 2), rimMat);
  frontSpin.add(new THREE.Mesh(frontTireGeo, tireMat), frontRim);
  frontPivot.add(frontSpin);
  wheels.push(frontSpin);

  // Green Brembo caliper on front fork
  const caliper = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.11, 0.09)), m.caliperMaterial);
  caliper.position.set(-0.1, -0.36, -0.18);
  frontPivot.add(caliper);

  // Sculpted metallic emerald fairing & fuel tank
  const fairing = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.56, 1.05)), m.paintMaterial);
  fairing.position.set(0, 0.66, -0.12);
  fairing.castShadow = true;
  bodyGroup.add(fairing);

  // Belly pan carbon lower fairing
  const belly = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.24, 0.92)), m.carbonMat);
  belly.position.set(0, 0.34, 0.06);
  bodyGroup.add(belly);

  // Lime green racing accent stripes
  const stripeGeo = track(new THREE.BoxGeometry(0.49, 0.06, 0.64));
  const stripe = new THREE.Mesh(stripeGeo, m.accentMaterial);
  stripe.position.set(0, 0.78, -0.18);
  bodyGroup.add(stripe);

  // Carbon aero winglets
  const wingletGeo = track(new THREE.BoxGeometry(0.76, 0.04, 0.2));
  const winglet = new THREE.Mesh(wingletGeo, m.carbonMat);
  winglet.position.set(0, 0.72, -0.58);
  bodyGroup.add(winglet);

  // Sculpted tank + rider seat + aggressive elevated tail cowl
  const tank = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.28, 0.62)), m.paintMaterial);
  tank.position.set(0, 1.02, -0.08);
  const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.08, 0.54)), m.carbonMat);
  seat.position.set(0, 0.88, 0.46);
  const tail = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.16, 0.48)), m.paintMaterial);
  tail.position.set(0, 1.04, 0.88);
  tail.rotation.x = 0.28;
  bodyGroup.add(tank, seat, tail);

  // Front nose cowl, clear windscreen, twin slit LED headlights
  const windscreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.26, 0.34)), m.glassMat);
  windscreen.position.set(0, 1.08, -0.62);
  windscreen.rotation.x = -0.6;
  const headL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.05, 0.08)), m.drlWhiteMat);
  headL.position.set(-0.13, 0.8, -0.68);
  const headR = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.05, 0.08)), m.drlWhiteMat);
  headR.position.set(0.13, 0.8, -0.68);
  const tailLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.06, 0.06)), m.brakeLightMaterial);
  tailLed.position.set(0, 1.06, 1.12);
  bodyGroup.add(windscreen, headL, headR, tailLed);

  // Titanium Akrapovic side exhaust + flame
  const exhaust = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.065, 0.46, 10)).rotateX(Math.PI / 2), m.chromeMat);
  exhaust.position.set(0.24, 0.4, 0.66);
  exhaust.rotation.x = -0.25;
  bodyGroup.add(exhaust);

  const flames = createExhaustFlames(bodyGroup, track, [[0.24, 0.44, 0.94]], 0.72);

  return {
    root,
    leanGroup,
    bodyGroup,
    paintMaterial: m.paintMaterial,
    accentMaterial: m.accentMaterial,
    caliperMaterial: m.caliperMaterial,
    brakeLightMaterial: m.brakeLightMaterial,
    wheels,
    frontPivots,
    crankPivot: null,
    ...flames,
    dispose: disposeAll,
  };
}

/**
 * 7. Aero Road Bicycle (Cobalt Blue & White carbon frame, drop bars, spinning crankset)
 */
function buildRoadBike(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  const { track, disposeAll } = createTracker();
  const root = new THREE.Group();
  const leanGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(leanGroup);
  leanGroup.add(bodyGroup);
  const m = buildStandardMats(spec, track, { metalness: 0.42, roughness: 0.24, clearcoat: 0.9 });
  const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.85 }));
  const rimAccentMat = track(new THREE.MeshStandardMaterial({ color: 0x1d6ed8, roughness: 0.3 }));

  attachContactShadow(root, shadowTex, track, 1.0, 2.8, 0.45);

  const wheels: THREE.Object3D[] = [];
  const frontPivots: THREE.Object3D[] = [];

  const makeBikeWheel = (zPos: number, parent: THREE.Object3D, yPos: number) => {
    const spin = new THREE.Group();
    spin.position.set(0, yPos, zPos);
    const tire = new THREE.Mesh(track(new THREE.TorusGeometry(0.36, 0.028, 10, 28)).rotateY(Math.PI / 2), tireMat);
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.02, 8, 28)).rotateY(Math.PI / 2), rimAccentMat);
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 10)).rotateZ(Math.PI / 2), m.chromeMat);
    const spkGeo = track(new THREE.BoxGeometry(0.008, 0.62, 0.01));
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(spkGeo, m.chromeMat);
      sp.rotation.x = (i * Math.PI) / 4;
      spin.add(sp);
    }
    spin.add(tire, rim, hub);
    parent.add(spin);
    wheels.push(spin);
  };

  // Rear wheel
  makeBikeWheel(0.68, bodyGroup, 0.39);

  // Front fork + drop handlebars + wheel
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0.92, -0.44);
  bodyGroup.add(frontPivot);
  frontPivots.push(frontPivot);

  const forkBladeGeo = track(new THREE.BoxGeometry(0.03, 0.58, 0.05));
  [-0.05, 0.05].forEach((fx) => {
    const fb = new THREE.Mesh(forkBladeGeo, m.paintMaterial);
    fb.position.set(fx, -0.27, -0.1);
    fb.rotation.x = 0.32;
    frontPivot.add(fb);
  });

  // White taped drop handlebars
  const topBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 8)).rotateZ(Math.PI / 2), m.accentMaterial);
  topBar.position.set(0, 0.06, -0.06);
  const stem = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.035, 0.14)), m.carbonMat);
  stem.position.set(0, 0.06, 0);
  const hoodGeo = track(new THREE.BoxGeometry(0.035, 0.09, 0.06));
  const hL = new THREE.Mesh(hoodGeo, m.carbonMat);
  hL.position.set(-0.24, 0.09, -0.1);
  const hR = new THREE.Mesh(hoodGeo, m.carbonMat);
  hR.position.set(0.24, 0.09, -0.1);
  const frontLamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.04, 0.06)), m.drlWhiteMat);
  frontLamp.position.set(0, 0.06, -0.12);
  frontPivot.add(topBar, stem, hL, hR, frontLamp);

  makeBikeWheel(-0.22, frontPivot, -0.53);

  // Classic Aero Diamond Frame (Blue with crisp white diagonal accent tube)
  const addTube = (p1: THREE.Vector3, p2: THREE.Vector3, radius: number, mat: THREE.Material) => {
    const len = p1.distanceTo(p2);
    const tube = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius, len, 8)), mat);
    tube.position.copy(p1).add(p2).multiplyScalar(0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
    tube.castShadow = true;
    bodyGroup.add(tube);
  };

  const bb = new THREE.Vector3(0, 0.34, 0.08);
  const headTop = new THREE.Vector3(0, 0.92, -0.44);
  const seatTop = new THREE.Vector3(0, 0.9, 0.28);
  const rearAxle = new THREE.Vector3(0, 0.39, 0.68);

  addTube(bb, seatTop, 0.028, m.paintMaterial);
  addTube(seatTop, headTop, 0.026, m.paintMaterial);
  addTube(bb, headTop, 0.032, m.paintMaterial);
  // Crisp white accent stripe band along down tube
  const midA = bb.clone().lerp(headTop, 0.38);
  const midB = bb.clone().lerp(headTop, 0.68);
  addTube(midA, midB, 0.035, m.accentMaterial);

  addTube(bb, rearAxle, 0.018, m.paintMaterial);
  addTube(seatTop.clone().add(new THREE.Vector3(0, -0.06, 0)), rearAxle, 0.016, m.paintMaterial);

  // Seatpost & black racing saddle
  const seatPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8)), m.carbonMat);
  seatPost.position.set(0, 1.03, 0.3);
  seatPost.rotation.x = 0.14;
  const saddle = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.05, 0.3)), m.carbonMat);
  saddle.position.set(0, 1.16, 0.32);
  const tailLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.05, 0.04)), m.brakeLightMaterial);
  tailLed.position.set(0, 1.08, 0.38);
  bodyGroup.add(seatPost, saddle, tailLed);

  // Rotating Crankset + Pedals
  const crankPivot = new THREE.Group();
  crankPivot.position.copy(bb);
  bodyGroup.add(crankPivot);
  const ring = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16)).rotateZ(Math.PI / 2), m.carbonMat);
  ring.position.x = 0.055;
  const armL = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.18, 0.03)), m.carbonMat);
  armL.position.set(-0.06, 0.09, 0);
  const armR = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.18, 0.03)), m.carbonMat);
  armR.position.set(0.06, -0.09, 0);
  const pedL = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.025, 0.07)), m.carbonMat);
  pedL.position.set(-0.1, 0.17, 0);
  const pedR = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.025, 0.07)), m.carbonMat);
  pedR.position.set(0.1, -0.17, 0);
  crankPivot.add(ring, armL, armR, pedL, pedR);

  return {
    root,
    leanGroup,
    bodyGroup,
    paintMaterial: m.paintMaterial,
    accentMaterial: m.accentMaterial,
    caliperMaterial: m.caliperMaterial,
    brakeLightMaterial: m.brakeLightMaterial,
    wheels,
    frontPivots,
    crankPivot,
    flameLeft: null,
    flameRight: null,
    flameInnerLeft: null,
    flameInnerRight: null,
    nitroGlow: null,
    dispose: disposeAll,
  };
}

/**
 * Factory creating the exact detailed 3D Three.js model matching each of the 7 vehicles.
 */
export function buildVehicle3D(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): VehicleRig {
  switch (spec.id) {
    case 'bmw_m8':
      return buildBmwM8(spec, shadowTex);
    case 'mercedes_gt':
      return buildMercedesGt(spec, shadowTex);
    case 'lamborghini_revuelto':
      return buildLamborghiniRevuelto(spec, shadowTex);
    case 'audi_r8':
      return buildAudiR8(spec, shadowTex);
    case 'range_rover':
      return buildRangeRover(spec, shadowTex);
    case 'race_moto':
      return buildRaceMoto(spec, shadowTex);
    case 'road_bike':
      return buildRoadBike(spec, shadowTex);
    default:
      return buildBmwM8(spec, shadowTex);
  }
}

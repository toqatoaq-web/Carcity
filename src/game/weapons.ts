import * as THREE from 'three';
import type { WeaponId, WeaponSpec } from './types';

export const WEAPON_SHEET_URL = '/assets/aistudio/IMG_0322_effc027d.png';
export const WEAPON_SHEET_FALLBACK_URL = '/assets/weapons/sheet.webp';

export const WEAPON_SPECS: WeaponSpec[] = [
  {
    id: 'rpg',
    name: 'قاذف صواريخ RPG',
    shortName: 'RPG',
    description: 'انفجار واسع النطاق مع ارتداد قوي وضرر مدمر ضد المركبات.',
    row: 0,
    col: 0,
    crop: { x: 0.015, y: 0.14, w: 0.27, h: 0.30 },
    fireRateSec: 1.05,
    damage: 115,
    vehicleDamageMult: 1.9,
    projectileSpeed: 42,
    projectileLife: 2.8,
    pellets: 1,
    spreadRad: 0.008,
    blastRadius: 6.2,
    gravityArc: 1.6,
    recoil: 0.36,
    muzzleColor: '#fb923c',
    projectileColor: '#facc15',
    projectileRadius: 0.24,
    stats: { power: 98, rate: 20, range: 82 },
  },
  {
    id: 'assault_rifle',
    name: 'بندقية هجومية',
    shortName: 'هجومية',
    description: 'إطلاق سريع ومتوازن بدقة عالية لمواجهات العصابات.',
    row: 0,
    col: 1,
    crop: { x: 0.256, y: 0.12, w: 0.252, h: 0.34 },
    fireRateSec: 0.13,
    damage: 24,
    vehicleDamageMult: 0.85,
    projectileSpeed: 76,
    projectileLife: 1.6,
    pellets: 1,
    spreadRad: 0.018,
    blastRadius: 0,
    gravityArc: 0,
    recoil: 0.075,
    muzzleColor: '#fde047',
    projectileColor: '#fbbf24',
    projectileRadius: 0.12,
    stats: { power: 52, rate: 80, range: 76 },
  },
  {
    id: 'minigun',
    name: 'رشاش Minigun دوار',
    shortName: 'Minigun',
    description: 'معدل إطلاق نار كثيف جداً بسبطانات دوارة فولاذية.',
    row: 0,
    col: 2,
    crop: { x: 0.506, y: 0.11, w: 0.248, h: 0.35 },
    fireRateSec: 0.055,
    damage: 14,
    vehicleDamageMult: 1.25,
    projectileSpeed: 80,
    projectileLife: 1.4,
    pellets: 1,
    spreadRad: 0.048,
    blastRadius: 0,
    gravityArc: 0,
    recoil: 0.06,
    muzzleColor: '#fbbf24',
    projectileColor: '#fef08a',
    projectileRadius: 0.1,
    hasSpinBarrel: true,
    stats: { power: 68, rate: 100, range: 64 },
  },
  {
    id: 'plasma_rifle',
    name: 'سلاح البلازما',
    shortName: 'بلازما',
    description: 'طلقات طاقة زرقاء مضيئة تخترق الدروع بسرعة عالية.',
    row: 0,
    col: 3,
    crop: { x: 0.742, y: 0.16, w: 0.248, h: 0.28 },
    fireRateSec: 0.22,
    damage: 42,
    vehicleDamageMult: 1.45,
    projectileSpeed: 68,
    projectileLife: 1.9,
    pellets: 1,
    spreadRad: 0.01,
    blastRadius: 2.3,
    gravityArc: 0,
    recoil: 0.1,
    muzzleColor: '#38bdf8',
    projectileColor: '#22d3ee',
    projectileRadius: 0.2,
    stats: { power: 78, rate: 64, range: 86 },
  },
  {
    id: 'shotgun',
    name: 'شوت جن Shotgun',
    shortName: 'شوت جن',
    description: 'انتشار 6 شظايا فتاكة للمسافات القريبة.',
    row: 1,
    col: 0,
    crop: { x: 0.015, y: 0.58, w: 0.252, h: 0.28 },
    fireRateSec: 0.56,
    damage: 18,
    vehicleDamageMult: 0.9,
    projectileSpeed: 58,
    projectileLife: 0.55,
    pellets: 6,
    spreadRad: 0.13,
    blastRadius: 0,
    gravityArc: 0,
    recoil: 0.24,
    muzzleColor: '#fb923c',
    projectileColor: '#fdba74',
    projectileRadius: 0.09,
    stats: { power: 84, rate: 36, range: 30 },
  },
  {
    id: 'heavy_mg',
    name: 'مدفع رشاش مزدوج ثقيل',
    shortName: 'رشاش ثقيل',
    description: 'سبطانتان متوازيتان بضرر مضاعف (2x) ضد السيارات والمدرعات.',
    row: 1,
    col: 1,
    crop: { x: 0.268, y: 0.56, w: 0.236, h: 0.32 },
    fireRateSec: 0.16,
    damage: 28,
    vehicleDamageMult: 2.0,
    projectileSpeed: 74,
    projectileLife: 1.7,
    pellets: 2,
    spreadRad: 0.028,
    blastRadius: 0,
    gravityArc: 0,
    recoil: 0.13,
    muzzleColor: '#fde047',
    projectileColor: '#f59e0b',
    projectileRadius: 0.14,
    stats: { power: 92, rate: 72, range: 74 },
  },
  {
    id: 'grenade_launcher',
    name: 'قاذف قنابل',
    shortName: 'قنابل',
    description: 'قذائف مقوسة تنفجر فور ملامسة الأرض أو الأعداء.',
    row: 1,
    col: 2,
    crop: { x: 0.506, y: 0.56, w: 0.228, h: 0.32 },
    fireRateSec: 0.68,
    damage: 90,
    vehicleDamageMult: 1.75,
    projectileSpeed: 31,
    projectileLife: 3.0,
    pellets: 1,
    spreadRad: 0.015,
    blastRadius: 5.4,
    gravityArc: 18.5,
    recoil: 0.22,
    muzzleColor: '#f97316',
    projectileColor: '#4ade80',
    projectileRadius: 0.2,
    stats: { power: 90, rate: 32, range: 60 },
  },
  {
    id: 'sniper',
    name: 'بندقية قناصة Sniper',
    shortName: 'قناصة',
    description: 'مدى بعيد للغاية ودقة قاتلة مع تكبير كاميرا عند التصويب.',
    row: 1,
    col: 3,
    crop: { x: 0.722, y: 0.58, w: 0.268, h: 0.29 },
    fireRateSec: 0.85,
    damage: 120,
    vehicleDamageMult: 1.4,
    projectileSpeed: 135,
    projectileLife: 2.2,
    pellets: 1,
    spreadRad: 0.002,
    blastRadius: 0,
    gravityArc: 0,
    recoil: 0.28,
    zoomFov: 26,
    muzzleColor: '#e0f2fe',
    projectileColor: '#7dd3fc',
    projectileRadius: 0.12,
    stats: { power: 96, rate: 26, range: 100 },
  },
];

export function getWeaponSpec(id: WeaponId | string): WeaponSpec {
  return WEAPON_SPECS.find((w) => w.id === id) ?? WEAPON_SPECS[1];
}

export interface WeaponRig {
  root: THREE.Group;
  muzzleOffset: THREE.Vector3;
  muzzleFlash: THREE.Mesh;
  muzzleLight: THREE.PointLight;
  spinBarrel: THREE.Group | null;
  dispose: () => void;
}

/**
 * Builds a detailed 3D weapon model matching the silhouette & color palette
 * of the 8 attached weapons. Positioned in the player's right hand pivot
 * where forward aim points along -Z.
 */
export function buildWeapon3D(spec: WeaponSpec): WeaponRig {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  const darkMetal = track(new THREE.MeshStandardMaterial({ color: 0x1e232a, metalness: 0.78, roughness: 0.34 }));
  const gunmetal = track(new THREE.MeshStandardMaterial({ color: 0x454d58, metalness: 0.84, roughness: 0.28 }));
  const oliveMat = track(new THREE.MeshStandardMaterial({ color: 0x5c5d41, metalness: 0.38, roughness: 0.62 }));
  const woodGrip = track(new THREE.MeshStandardMaterial({ color: 0x5c4030, metalness: 0.1, roughness: 0.8 }));
  const redShell = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.18, roughness: 0.42 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.82, roughness: 0.3 }));
  const yellowBand = track(new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.3, roughness: 0.5 }));
  const plasmaGlow = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x0ea5e9),
      emissiveIntensity: 2.6,
      roughness: 0.15,
      metalness: 0.2,
    }),
  );

  // Base hand offset inside rightArmPivot (hand is at y = -0.5, forward is -Z)
  const g = new THREE.Group();
  g.position.set(0.02, -0.44, -0.18);
  root.add(g);

  let spinBarrel: THREE.Group | null = null;
  let muzzleZ = -0.58;
  let muzzleY = 0.04;
  let flashRadius = 0.2;

  switch (spec.id) {
    case 'rpg': {
      // Olive/gunmetal launch tube + rear exhaust cone + scope + yellow warhead
      const tube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 0.96, 10)), gunmetal);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0, 0.06, -0.04);
      const wrap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.065, 0.38, 10)), oliveMat);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.set(0, 0.06, 0.12);
      const cone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.055, 0.2, 10)), gunmetal);
      cone.rotation.x = Math.PI / 2;
      cone.position.set(0, 0.06, 0.48);
      const warhead = new THREE.Mesh(track(new THREE.ConeGeometry(0.088, 0.28, 10)), oliveMat);
      warhead.rotation.x = -Math.PI / 2;
      warhead.position.set(0, 0.06, -0.6);
      const warheadRear = new THREE.Mesh(track(new THREE.CylinderGeometry(0.088, 0.052, 0.14, 10)), oliveMat);
      warheadRear.rotation.x = Math.PI / 2;
      warheadRear.position.set(0, 0.06, -0.42);
      const stripe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.091, 0.091, 0.045, 10)), yellowBand);
      stripe.rotation.x = Math.PI / 2;
      stripe.position.set(0, 0.06, -0.48);
      const scope = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8)), darkMetal);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(-0.06, 0.14, -0.08);
      const grip1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.14, 0.05)), woodGrip);
      grip1.position.set(0, -0.05, -0.18);
      const grip2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.14, 0.05)), darkMetal);
      grip2.position.set(0, -0.05, 0.02);
      g.add(tube, wrap, cone, warhead, warheadRear, stripe, scope, grip1, grip2);
      muzzleZ = -0.78;
      muzzleY = 0.06;
      flashRadius = 0.34;
      break;
    }

    case 'assault_rifle': {
      const receiver = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.11, 0.44)), darkMetal);
      receiver.position.set(0, 0.03, -0.06);
      const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 8)), gunmetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.04, -0.42);
      const handguard = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.08, 0.24)), darkMetal);
      handguard.position.set(0, 0.035, -0.3);
      const mag = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.2, 0.09)), gunmetal);
      mag.position.set(0, -0.1, -0.12);
      mag.rotation.x = 0.18;
      const stock = new THREE.Mesh(track(new THREE.BoxGeometry(0.065, 0.12, 0.22)), darkMetal);
      stock.position.set(0, 0.02, 0.22);
      const holo = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.065, 0.1)), gunmetal);
      holo.position.set(0, 0.11, -0.05);
      const holoDot = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.02, 0.02)), redShell);
      holoDot.position.set(0, 0.115, -0.02);
      const foregrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.12, 0.04)), darkMetal);
      foregrip.position.set(0, -0.055, -0.3);
      g.add(receiver, barrel, handguard, mag, stock, holo, holoDot, foregrip);
      muzzleZ = -0.62;
      muzzleY = 0.04;
      flashRadius = 0.18;
      break;
    }

    case 'minigun': {
      const housing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 12)), darkMetal);
      housing.rotation.x = Math.PI / 2;
      housing.position.set(0, 0.02, 0.02);
      const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 10)), gunmetal);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0.14, -0.06, 0.06);
      const ammoBelt = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.06, 0.08)), brassMat);
      ammoBelt.position.set(0.08, -0.02, 0.05);
      const topHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.08, 0.16)), darkMetal);
      topHandle.position.set(0, 0.16, -0.04);

      spinBarrel = new THREE.Group();
      spinBarrel.position.set(0, 0.02, -0.14);
      const bGeo = track(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 6));
      bGeo.rotateX(Math.PI / 2);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const b = new THREE.Mesh(bGeo, gunmetal);
        b.position.set(Math.cos(a) * 0.052, Math.sin(a) * 0.052, -0.26);
        spinBarrel.add(b);
      }
      const clamp1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.035, 10)), darkMetal);
      clamp1.rotation.x = Math.PI / 2;
      clamp1.position.set(0, 0, -0.22);
      const clamp2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.035, 10)), darkMetal);
      clamp2.rotation.x = Math.PI / 2;
      clamp2.position.set(0, 0, -0.45);
      spinBarrel.add(clamp1, clamp2);

      g.add(housing, drum, ammoBelt, topHandle, spinBarrel);
      muzzleZ = -0.7;
      muzzleY = 0.02;
      flashRadius = 0.24;
      break;
    }

    case 'plasma_rifle': {
      const frame = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.15, 0.54)), gunmetal);
      frame.position.set(0, 0.03, -0.12);
      const frontTip = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.16, 0.16)), darkMetal);
      frontTip.position.set(0, 0.03, -0.4);
      const coreGlow = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 10)), plasmaGlow);
      coreGlow.rotation.x = Math.PI / 2;
      coreGlow.position.set(0, 0.06, -0.22);
      const rearCoil = new THREE.Mesh(track(new THREE.BoxGeometry(0.125, 0.06, 0.12)), plasmaGlow);
      rearCoil.position.set(0, 0.07, 0.04);
      const muzzleGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.1, 0.04)), plasmaGlow);
      muzzleGlow.position.set(0, 0.03, -0.49);
      const stock = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.13, 0.24)), darkMetal);
      stock.position.set(0, 0.01, 0.2);
      const underGrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.055, 0.16)), woodGrip);
      underGrip.position.set(0, -0.06, -0.26);
      g.add(frame, frontTip, coreGlow, rearCoil, muzzleGlow, stock, underGrip);
      muzzleZ = -0.56;
      muzzleY = 0.03;
      flashRadius = 0.26;
      break;
    }

    case 'shotgun': {
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.11, 0.42)), darkMetal);
      body.position.set(0, 0.03, -0.06);
      const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.46, 8)), gunmetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.06, -0.34);
      const magTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 8)), darkMetal);
      magTube.rotation.x = Math.PI / 2;
      magTube.position.set(0, 0.01, -0.32);
      const pump = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.06, 0.16)), gunmetal);
      pump.position.set(0, 0.0, -0.3);
      const stock = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.13, 0.25)), darkMetal);
      stock.position.set(0, -0.01, 0.24);
      // Iconic red side saddle shells from attached photo
      const shellGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 6));
      for (let i = 0; i < 4; i++) {
        const shell = new THREE.Mesh(shellGeo, redShell);
        shell.position.set(-0.048, 0.03, -0.03 - i * 0.03);
        g.add(shell);
      }
      g.add(body, barrel, magTube, pump, stock);
      muzzleZ = -0.6;
      muzzleY = 0.05;
      flashRadius = 0.28;
      break;
    }

    case 'heavy_mg': {
      // Twin parallel barrels with olive ammo boxes on each side!
      const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.14, 0.4)), darkMetal);
      chassis.position.set(0, 0.03, -0.06);
      const barrelGeo = track(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 8));
      barrelGeo.rotateX(Math.PI / 2);
      const bLeft = new THREE.Mesh(barrelGeo, gunmetal);
      bLeft.position.set(-0.065, 0.05, -0.44);
      const bRight = new THREE.Mesh(barrelGeo, gunmetal);
      bRight.position.set(0.065, 0.05, -0.44);
      const boxGeo = track(new THREE.BoxGeometry(0.11, 0.16, 0.18));
      const ammoL = new THREE.Mesh(boxGeo, oliveMat);
      ammoL.position.set(-0.18, -0.02, -0.06);
      const ammoR = new THREE.Mesh(boxGeo, oliveMat);
      ammoR.position.set(0.18, -0.02, -0.06);
      const beltL = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.04, 0.06)), brassMat);
      beltL.position.set(-0.12, 0.06, -0.06);
      const beltR = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.04, 0.06)), brassMat);
      beltR.position.set(0.12, 0.06, -0.06);
      g.add(chassis, bLeft, bRight, ammoL, ammoR, beltL, beltR);
      muzzleZ = -0.74;
      muzzleY = 0.05;
      flashRadius = 0.25;
      break;
    }

    case 'grenade_launcher': {
      // Wide rotary drum + fat barrel + top red-dot scope
      const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(0.125, 0.125, 0.2, 12)), darkMetal);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(0, 0.02, -0.06);
      const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.058, 0.36, 10)), gunmetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.06, -0.32);
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.04, 0.38)), darkMetal);
      rail.position.set(0, 0.14, -0.14);
      const scope = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 8)), gunmetal);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.19, -0.06);
      const foregrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.15, 0.045)), darkMetal);
      foregrip.position.set(0, -0.06, -0.34);
      const stock = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.11, 0.26)), darkMetal);
      stock.position.set(0, 0.06, 0.18);
      g.add(drum, barrel, rail, scope, foregrip, stock);
      muzzleZ = -0.54;
      muzzleY = 0.06;
      flashRadius = 0.28;
      break;
    }

    case 'sniper': {
      // Long matte black precision barrel + big optic scope + bipod
      const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.11, 0.5)), darkMetal);
      chassis.position.set(0, 0.02, -0.02);
      const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.022, 0.68, 8)), gunmetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.055, -0.52);
      const brake = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.04, 0.09)), darkMetal);
      brake.position.set(0, 0.055, -0.88);
      const scope = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.032, 0.34, 10)), gunmetal);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.135, -0.08);
      const mag = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.11, 0.09)), gunmetal);
      mag.position.set(0, -0.07, -0.14);
      const stock = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.12, 0.28)), darkMetal);
      stock.position.set(0, 0.01, 0.28);
      const bipodL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 6)), gunmetal);
      bipodL.position.set(-0.06, -0.07, -0.46);
      bipodL.rotation.z = 0.35;
      const bipodR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 6)), gunmetal);
      bipodR.position.set(0.06, -0.07, -0.46);
      bipodR.rotation.z = -0.35;
      g.add(chassis, barrel, brake, scope, mag, stock, bipodL, bipodR);
      muzzleZ = -0.94;
      muzzleY = 0.055;
      flashRadius = 0.22;
      break;
    }
  }

  const muzzleFlash = new THREE.Mesh(
    track(new THREE.SphereGeometry(flashRadius, 8, 8)),
    track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(spec.muzzleColor),
        transparent: true,
        opacity: 0.94,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  muzzleFlash.position.set(0, muzzleY, muzzleZ);
  muzzleFlash.visible = false;
  g.add(muzzleFlash);

  const muzzleLight = new THREE.PointLight(new THREE.Color(spec.muzzleColor), 0, 8);
  muzzleLight.position.set(0, muzzleY, muzzleZ - 0.06);
  g.add(muzzleLight);

  return {
    root,
    muzzleOffset: new THREE.Vector3(0.02, -0.44 + muzzleY, -0.18 + muzzleZ),
    muzzleFlash,
    muzzleLight,
    spinBarrel,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

let cachedIcons: Record<string, string> | null = null;
let pendingPromise: Promise<Record<string, string>> | null = null;

/**
 * Slices the 2x4 weapon sheet via Canvas, removes the white background (Chroma-Key),
 * keeps the largest central connected silhouette (preventing neighbor bleed), and trims tightly.
 */
export function loadSlicedWeaponIcons(): Promise<Record<string, string>> {
  if (cachedIcons) return Promise.resolve(cachedIcons);
  if (pendingPromise) return pendingPromise;

  pendingPromise = new Promise<Record<string, string>>((resolve) => {
    const loadFrom = (url: string, allowFallback: boolean) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        const result: Record<string, string> = {};
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;

        for (const spec of WEAPON_SPECS) {
          const sx = Math.round(spec.crop.x * iw);
          const sy = Math.round(spec.crop.y * ih);
          const sw = Math.round(spec.crop.w * iw);
          const sh = Math.round(spec.crop.h * ih);

          const work = document.createElement('canvas');
          const outMax = 320;
          const scale = Math.min(1, outMax / Math.max(sw, sh));
          work.width = Math.max(1, Math.round(sw * scale));
          work.height = Math.max(1, Math.round(sh * scale));
          const ctx = work.getContext('2d', { willReadFrequently: true });
          if (!ctx) continue;

          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, work.width, work.height);
          const imgData = ctx.getImageData(0, 0, work.width, work.height);
          const d = imgData.data;
          const w = work.width;
          const h = work.height;

          // 1) White background chroma-key removal with gentle feathering
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i];
            const g = d[i + 1];
            const b = d[i + 2];
            const minC = Math.min(r, g, b);
            const sat = Math.max(r, g, b) - minC;
            if (minC >= 238 && sat < 20) {
              d[i + 3] = 0;
            } else if (minC >= 216 && sat < 24) {
              const f = (238 - minC) / 22;
              d[i + 3] = Math.round(d[i + 3] * Math.max(0, Math.min(1, f)));
            }
          }

          // 2) Keep only components touching near the center (filters out tiny neighbor tip bleed)
          const total = w * h;
          const labels = new Int32Array(total);
          let nextLabel = 1;
          const sizes: number[] = [0];
          const centerDistSq: number[] = [Infinity];
          const cx0 = w * 0.5;
          const cy0 = h * 0.5;
          const stack: number[] = [];

          for (let idx = 0; idx < total; idx++) {
            if (labels[idx] !== 0 || d[idx * 4 + 3] <= 24) continue;
            const lbl = nextLabel++;
            let count = 0;
            let minD = Infinity;
            stack.push(idx);
            labels[idx] = lbl;
            while (stack.length > 0) {
              const cur = stack.pop()!;
              count++;
              const px = cur % w;
              const py = (cur - px) / w;
              const dx = px - cx0;
              const dy = py - cy0;
              const ds = dx * dx + dy * dy;
              if (ds < minD) minD = ds;

              if (px > 0 && labels[cur - 1] === 0 && d[(cur - 1) * 4 + 3] > 24) {
                labels[cur - 1] = lbl;
                stack.push(cur - 1);
              }
              if (px < w - 1 && labels[cur + 1] === 0 && d[(cur + 1) * 4 + 3] > 24) {
                labels[cur + 1] = lbl;
                stack.push(cur + 1);
              }
              if (py > 0 && labels[cur - w] === 0 && d[(cur - w) * 4 + 3] > 24) {
                labels[cur - w] = lbl;
                stack.push(cur - w);
              }
              if (py < h - 1 && labels[cur + w] === 0 && d[(cur + w) * 4 + 3] > 24) {
                labels[cur + w] = lbl;
                stack.push(cur + w);
              }
            }
            sizes.push(count);
            centerDistSq.push(minD);
          }

          // Pick main weapon component: largest component whose closest pixel is near center
          let mainLbl = 1;
          let bestScore = -1;
          for (let lbl = 1; lbl < nextLabel; lbl++) {
            if (sizes[lbl] < 120) continue;
            const distPenalty = Math.sqrt(centerDistSq[lbl]) / Math.max(w, h);
            const score = sizes[lbl] * (1 - Math.min(0.6, distPenalty));
            if (score > bestScore) {
              bestScore = score;
              mainLbl = lbl;
            }
          }

          // Retain main component + any small detached detail near it (drop edge neighbor fragments)
          let minX = w;
          let minY = h;
          let maxX = 0;
          let maxY = 0;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const idx = y * w + x;
              const lbl = labels[idx];
              if (lbl !== mainLbl && (lbl === 0 || x <= 6 || x >= w - 7 || y <= 3 || y >= h - 4)) {
                d[idx * 4 + 3] = 0;
              } else if (lbl !== mainLbl && sizes[lbl] < sizes[mainLbl] * 0.08 && centerDistSq[lbl] > (Math.min(w, h) * 0.35) ** 2) {
                d[idx * 4 + 3] = 0;
              }
              if (d[idx * 4 + 3] > 20) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }

          ctx.putImageData(imgData, 0, 0);

          if (maxX > minX && maxY > minY) {
            const pad = 6;
            const rx = Math.max(0, minX - pad);
            const ry = Math.max(0, minY - pad);
            const rw = Math.min(w - rx, maxX - minX + pad * 2);
            const rh = Math.min(h - ry, maxY - minY + pad * 2);
            const out = document.createElement('canvas');
            out.width = rw;
            out.height = rh;
            const oCtx = out.getContext('2d');
            if (oCtx) {
              oCtx.drawImage(work, rx, ry, rw, rh, 0, 0, rw, rh);
              result[spec.id] = out.toDataURL('image/png');
              continue;
            }
          }
          result[spec.id] = work.toDataURL('image/png');
        }

        cachedIcons = result;
        resolve(result);
      };
      img.onerror = () => {
        if (allowFallback) {
          loadFrom(WEAPON_SHEET_FALLBACK_URL, false);
        } else {
          resolve({});
        }
      };
      img.src = url;
    };

    loadFrom(WEAPON_SHEET_URL, true);
  });

  return pendingPromise;
}

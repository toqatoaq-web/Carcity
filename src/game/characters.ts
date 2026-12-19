import * as THREE from 'three';
import type { DriverSpec } from './types';

export const CHARACTER_SHEET_URL = '/assets/aistudio/IMG_0321_fbc56ee9.png';
export const CHARACTER_SHEET_FALLBACK_URL = '/assets/characters/sheet.webp';

export const CHARACTER_SPECS: DriverSpec[] = [
  {
    id: 'red_racer',
    name: 'متسابق البدلة الحمراء',
    role: 'سائق سباقات رسمي مع خوذة',
    row: 0,
    col: 0,
    crop: { x: 0.135, y: 0.175, w: 0.175, h: 0.39 },
    palette: {
      skin: '#e0b08a',
      hair: '#4a3222',
      top: '#c9242b',
      topAccent: '#f1f5f9',
      pants: '#b91c23',
      shoes: '#dc2626',
      glove: '#b91c23',
      accessoryColor: '#f8fafc',
    },
    accessory: 'helmet_red',
    hairStyle: 'short',
  },
  {
    id: 'street_girl',
    name: 'فتاة الشارع',
    role: 'شعر بنفسجي وجاكيت أسود وأخضر',
    row: 0,
    col: 1,
    crop: { x: 0.32, y: 0.175, w: 0.175, h: 0.39 },
    palette: {
      skin: '#e7be9c',
      hair: '#8b2fc9',
      top: '#17191f',
      topAccent: '#4ade80',
      pants: '#1f232c',
      shoes: '#5b21b6',
      glove: '#1e1b4b',
      accessoryColor: '#22c55e',
      emissiveAccent: '#4ade80',
    },
    accessory: 'cap_purple',
    hairStyle: 'long_purple',
  },
  {
    id: 'cyber_racer',
    name: 'المتسابق المستقبلي',
    role: 'بدلة بيضاء ونظارة زرقاء مضيئة',
    row: 0,
    col: 2,
    crop: { x: 0.502, y: 0.175, w: 0.175, h: 0.39 },
    palette: {
      skin: '#c88e64',
      hair: '#17191e',
      top: '#e2e8f0',
      topAccent: '#38bdf8',
      pants: '#cbd5e1',
      shoes: '#f1f5f9',
      glove: '#334155',
      accessoryColor: '#06b6d4',
      emissiveAccent: '#38bdf8',
    },
    accessory: 'visor_cyber',
    hairStyle: 'fade',
  },
  {
    id: 'desert_driver',
    name: 'سائق الصحراء',
    role: 'بدلة كاكي وحزام برتقالي ونظارة',
    row: 0,
    col: 3,
    crop: { x: 0.688, y: 0.175, w: 0.178, h: 0.39 },
    palette: {
      skin: '#d8a27a',
      hair: '#5c3f28',
      top: '#b59d74',
      topAccent: '#ea580c',
      pants: '#9c8660',
      shoes: '#4b3b2c',
      glove: '#c2410c',
      accessoryColor: '#3f2e21',
    },
    accessory: 'goggles_desert',
    hairStyle: 'short',
    hasBeard: true,
  },
  {
    id: 'garage_mechanic',
    name: 'مهندسة الجراج',
    role: 'أفرول أزرق ومعدات صيانة',
    row: 1,
    col: 0,
    crop: { x: 0.135, y: 0.578, w: 0.175, h: 0.395 },
    palette: {
      skin: '#e2b58e',
      hair: '#3f2a1d',
      top: '#1f232b',
      topAccent: '#2563eb',
      pants: '#2563eb',
      shoes: '#6b4a30',
      glove: '#374151',
      accessoryColor: '#475569',
    },
    accessory: 'goggles_mechanic',
    hairStyle: 'messy',
  },
  {
    id: 'young_racer',
    name: 'السائق الشاب',
    role: 'بدلة صفراء ورمادية سريعة',
    row: 1,
    col: 1,
    crop: { x: 0.32, y: 0.578, w: 0.175, h: 0.395 },
    palette: {
      skin: '#e6bc98',
      hair: '#2c221b',
      top: '#eab308',
      topAccent: '#3f3f46',
      pants: '#3f3f46',
      shoes: '#f8fafc',
      glove: '#eab308',
      accessoryColor: '#facc15',
    },
    accessory: 'cap_yellow',
    hairStyle: 'short',
  },
  {
    id: 'veteran_captain',
    name: 'الكابتن المخضرم',
    role: 'جاكيت جلد بني وخبرة الطرق الطويلة',
    row: 1,
    col: 2,
    crop: { x: 0.502, y: 0.578, w: 0.175, h: 0.395 },
    palette: {
      skin: '#d9a882',
      hair: '#94a3b8',
      top: '#6b4226',
      topAccent: '#d6d3d1',
      pants: '#4a4338',
      shoes: '#523421',
      glove: '#5c3a21',
      accessoryColor: '#3b2b20',
    },
    accessory: 'goggles_veteran',
    hairStyle: 'short',
    hasBeard: true,
  },
  {
    id: 'pro_female',
    name: 'المتسابقة المحترفة',
    role: 'بدلة سوداء بخطوط وردية وخوذة',
    row: 1,
    col: 3,
    crop: { x: 0.688, y: 0.578, w: 0.178, h: 0.395 },
    palette: {
      skin: '#e5b996',
      hair: '#422c1d',
      top: '#181a22',
      topAccent: '#ec4899',
      pants: '#1e2029',
      shoes: '#db2777',
      glove: '#ec4899',
      accessoryColor: '#ec4899',
      emissiveAccent: '#f472b6',
    },
    accessory: 'helmet_pink',
    hairStyle: 'ponytail',
  },
];

export interface DriverRig {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  leftLegPivot: THREE.Object3D;
  rightLegPivot: THREE.Object3D;
  leftArmPivot: THREE.Object3D;
  rightArmPivot: THREE.Object3D;
  gunGroup: THREE.Group;
  muzzleFlash: THREE.Mesh;
  muzzleLight: THREE.PointLight;
  dispose: () => void;
}

/**
 * Builds an articulated composite 3D character matching each of the 8 attached designs.
 */
export function buildCharacter3D(
  spec: DriverSpec,
  shadowTex: THREE.CanvasTexture | null,
): DriverRig {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  const p = spec.palette;
  const skinMat = track(new THREE.MeshStandardMaterial({ color: p.skin, roughness: 0.65 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: p.hair, roughness: 0.82 }));
  const topMat = track(new THREE.MeshStandardMaterial({ color: p.top, roughness: 0.52, metalness: 0.16 }));
  const accentMat = track(
    new THREE.MeshStandardMaterial({
      color: p.topAccent,
      roughness: 0.36,
      metalness: 0.25,
      emissive: p.emissiveAccent ? new THREE.Color(p.emissiveAccent) : new THREE.Color(0x000000),
      emissiveIntensity: p.emissiveAccent ? 0.55 : 0,
    }),
  );
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: p.pants, roughness: 0.78 }));
  const shoeMat = track(new THREE.MeshStandardMaterial({ color: p.shoes, roughness: 0.48 }));
  const gloveMat = track(new THREE.MeshStandardMaterial({ color: p.glove, roughness: 0.55 }));
  const accMat = track(
    new THREE.MeshStandardMaterial({
      color: p.accessoryColor ?? '#334155',
      roughness: 0.28,
      metalness: 0.5,
      emissive: spec.accessory === 'visor_cyber' ? new THREE.Color(0x38bdf8) : new THREE.Color(0x000000),
      emissiveIntensity: spec.accessory === 'visor_cyber' ? 1.8 : 0,
    }),
  );
  const darkLensMat = track(new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.88, roughness: 0.12 }));

  // Optional contact shadow (disabled when mounted on motorcycle / bicycle)
  if (shadowTex) {
    const shadowGeo = track(new THREE.PlaneGeometry(1.15, 1.15));
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.y = 0.03;
    root.add(shadow);
  }

  // Legs
  const legGeo = track(new THREE.BoxGeometry(0.18, 0.78, 0.2));
  const stripeLegGeo = track(new THREE.BoxGeometry(0.05, 0.66, 0.22));
  const shoeGeo = track(new THREE.BoxGeometry(0.2, 0.12, 0.32));

  const buildLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.9, 0);
    const leg = new THREE.Mesh(legGeo, pantsMat);
    leg.position.y = -0.39;
    leg.castShadow = true;
    pivot.add(leg);

    const stripe = new THREE.Mesh(stripeLegGeo, accentMat);
    stripe.position.set(side * 0.09, -0.36, 0);
    pivot.add(stripe);

    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.82, -0.05);
    pivot.add(shoe);
    root.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // Torso group
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.92;
  root.add(torsoGroup);

  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.58, 0.28)), topMat);
  torso.position.y = 0.29;
  torso.castShadow = true;
  torsoGroup.add(torso);

  // Suit accent chest band & collar
  const chestBand = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.12, 0.3)), accentMat);
  chestBand.position.set(0, 0.38, 0);
  torsoGroup.add(chestBand);

  const collar = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.09, 0.3)), accentMat);
  collar.position.set(0, 0.58, 0);
  torsoGroup.add(collar);

  const belt = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.08, 0.3)), darkLensMat);
  belt.position.set(0, 0.04, 0);
  torsoGroup.add(belt);

  // Garage mechanic tied-waist denim jacket detail
  if (spec.id === 'garage_mechanic') {
    const tiedJacket = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.14, 0.34)), pantsMat);
    tiedJacket.position.set(0, 0.02, 0.02);
    torsoGroup.add(tiedJacket);
  }

  // Head
  const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.3, 0.3)), skinMat);
  head.position.set(0, 0.78, 0);
  head.castShadow = true;
  torsoGroup.add(head);

  // Beard / goatee for desert driver & veteran captain
  if (spec.hasBeard) {
    const beard = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.11, 0.1)), hairMat);
    beard.position.set(0, 0.67, -0.11);
    torsoGroup.add(beard);
  }

  // Hair variations
  const hairTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.11, 0.32)), hairMat);
  hairTop.position.set(0, 0.94, 0.01);
  torsoGroup.add(hairTop);

  if (spec.hairStyle === 'long_purple') {
    const sideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.32, 0.24)), hairMat);
    sideL.position.set(-0.16, 0.76, 0.04);
    const sideR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.32, 0.24)), hairMat);
    sideR.position.set(0.16, 0.76, 0.04);
    torsoGroup.add(sideL, sideR);
  } else if (spec.hairStyle === 'ponytail') {
    const tail = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.28, 0.1)), hairMat);
    tail.position.set(0, 0.74, 0.19);
    tail.rotation.x = 0.28;
    torsoGroup.add(tail);
  } else if (spec.hairStyle === 'messy') {
    const tuftL = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.16, 0.2)), hairMat);
    tuftL.position.set(-0.16, 0.84, 0.02);
    const tuftR = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.16, 0.2)), hairMat);
    tuftR.position.set(0.16, 0.84, 0.02);
    torsoGroup.add(tuftL, tuftR);
  }

  // Signature Accessories per character
  if (spec.accessory === 'visor_cyber') {
    const visor = new THREE.Mesh(track(new THREE.BoxGeometry(0.33, 0.09, 0.1)), accMat);
    visor.position.set(0, 0.81, -0.14);
    torsoGroup.add(visor);
  } else if (spec.accessory === 'cap_purple' || spec.accessory === 'cap_yellow') {
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.33, 0.09, 0.33)), spec.accessory === 'cap_yellow' ? accMat : darkLensMat);
    cap.position.set(0, 0.96, 0);
    const brim = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.035, 0.16)), darkLensMat);
    brim.position.set(0, 0.92, -0.2);
    torsoGroup.add(cap, brim);
  } else if (
    spec.accessory === 'goggles_desert' ||
    spec.accessory === 'goggles_mechanic' ||
    spec.accessory === 'goggles_veteran'
  ) {
    const gY = spec.accessory === 'goggles_mechanic' ? 0.6 : 0.91;
    const gZ = spec.accessory === 'goggles_mechanic' ? -0.14 : -0.14;
    const band = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.055, 0.32)), accMat);
    band.position.set(0, gY, spec.accessory === 'goggles_mechanic' ? -0.02 : 0.0);
    const lensGeo = track(new THREE.BoxGeometry(0.11, 0.08, 0.06));
    const lensL = new THREE.Mesh(lensGeo, darkLensMat);
    lensL.position.set(-0.08, gY, gZ);
    const lensR = new THREE.Mesh(lensGeo, darkLensMat);
    lensR.position.set(0.08, gY, gZ);
    torsoGroup.add(band, lensL, lensR);
  } else if (spec.accessory === 'helmet_red' || spec.accessory === 'helmet_pink') {
    // Sleek racing helmet clipped at hip / waist accent so face stays visible in third-person!
    const helmet = new THREE.Mesh(track(new THREE.SphereGeometry(0.17, 12, 10)), accMat);
    helmet.position.set(-0.34, 0.08, 0.05);
    const hVisor = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.1, 0.14)), darkLensMat);
    hVisor.position.set(-0.36, 0.09, -0.07);
    torsoGroup.add(helmet, hVisor);
  }

  // Arms + gloves
  const armGeo = track(new THREE.BoxGeometry(0.15, 0.54, 0.16));
  const handGeo = track(new THREE.BoxGeometry(0.14, 0.13, 0.15));

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.33, 0.54, 0);
  const leftArm = new THREE.Mesh(armGeo, topMat);
  leftArm.position.y = -0.22;
  leftArm.castShadow = true;
  const leftHand = new THREE.Mesh(handGeo, gloveMat);
  leftHand.position.y = -0.5;
  leftArmPivot.add(leftArm, leftHand);
  torsoGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.33, 0.54, 0);
  const rightArm = new THREE.Mesh(armGeo, topMat);
  rightArm.position.y = -0.22;
  rightArm.castShadow = true;
  const rightHand = new THREE.Mesh(handGeo, gloveMat);
  rightHand.position.y = -0.5;
  rightArmPivot.add(rightArm, rightHand);

  // Compact tactical blaster in right hand (hidden while riding vehicles)
  const gunGroup = new THREE.Group();
  const gunMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.82, roughness: 0.28 }));
  const gunBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.12, 0.32)), gunMat);
  gunBody.position.set(0, -0.44, -0.18);
  const gunTip = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.06, 0.08)), accentMat);
  gunTip.position.set(0, -0.41, -0.36);
  const muzzleFlash = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.16, 8, 8)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  muzzleFlash.position.set(0, -0.41, -0.46);
  muzzleFlash.visible = false;
  const muzzleLight = new THREE.PointLight(0xf59e0b, 0, 7);
  muzzleLight.position.set(0, -0.41, -0.5);
  gunGroup.add(gunBody, gunTip, muzzleFlash, muzzleLight);
  rightArmPivot.add(gunGroup);

  torsoGroup.add(rightArmPivot);

  return {
    root,
    torsoGroup,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    gunGroup,
    muzzleFlash,
    muzzleLight,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

let cachedPortraits: Record<string, string> | null = null;
let pendingPromise: Promise<Record<string, string>> | null = null;

/**
 * Slices the 2x4 "اختر سائقك" character sheet via Canvas, completely ignoring the top title,
 * removing the white studio background (Chroma-Key), and trimming outer transparent margin.
 */
export function loadSlicedCharacterPortraits(): Promise<Record<string, string>> {
  if (cachedPortraits) return Promise.resolve(cachedPortraits);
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

        for (const spec of CHARACTER_SPECS) {
          const sx = Math.round(spec.crop.x * iw);
          const sy = Math.round(spec.crop.y * ih);
          const sw = Math.round(spec.crop.w * iw);
          const sh = Math.round(spec.crop.h * ih);

          const work = document.createElement('canvas');
          const outMax = 380;
          const scale = Math.min(1, outMax / Math.max(sw, sh));
          work.width = Math.max(1, Math.round(sw * scale));
          work.height = Math.max(1, Math.round(sh * scale));
          const ctx = work.getContext('2d', { willReadFrequently: true });
          if (!ctx) continue;

          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, work.width, work.height);
          const imgData = ctx.getImageData(0, 0, work.width, work.height);
          const d = imgData.data;

          // White background chroma-key removal with gentle feathering
          let minX = work.width;
          let minY = work.height;
          let maxX = 0;
          let maxY = 0;
          for (let y = 0; y < work.height; y++) {
            for (let x = 0; x < work.width; x++) {
              const i = (y * work.width + x) * 4;
              const r = d[i];
              const g = d[i + 1];
              const b = d[i + 2];
              const minC = Math.min(r, g, b);
              const sat = Math.max(r, g, b) - minC;

              if (minC >= 236 && sat < 22) {
                d[i + 3] = 0;
              } else if (minC >= 214 && sat < 24) {
                const f = (236 - minC) / 22;
                d[i + 3] = Math.round(d[i + 3] * Math.max(0, Math.min(1, f)));
              }

              if (d[i + 3] > 20) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          ctx.putImageData(imgData, 0, 0);

          // Tight crop to the visible character + pedestal
          if (maxX > minX && maxY > minY) {
            const pad = 6;
            const cx = Math.max(0, minX - pad);
            const cy = Math.max(0, minY - pad);
            const cw = Math.min(work.width - cx, maxX - minX + pad * 2);
            const ch = Math.min(work.height - cy, maxY - minY + pad * 2);
            const finalCanvas = document.createElement('canvas');
            finalCanvas.width = cw;
            finalCanvas.height = ch;
            const fCtx = finalCanvas.getContext('2d');
            if (fCtx) {
              fCtx.drawImage(work, cx, cy, cw, ch, 0, 0, cw, ch);
              result[spec.id] = finalCanvas.toDataURL('image/png');
              continue;
            }
          }
          result[spec.id] = work.toDataURL('image/png');
        }

        cachedPortraits = result;
        resolve(result);
      };
      img.onerror = () => {
        if (allowFallback) {
          loadFrom(CHARACTER_SHEET_FALLBACK_URL, false);
        } else {
          resolve({});
        }
      };
      img.src = url;
    };

    loadFrom(CHARACTER_SHEET_URL, true);
  });

  return pendingPromise;
}

export function getCharacterSpec(id: string): DriverSpec {
  return CHARACTER_SPECS.find((c) => c.id === id) ?? CHARACTER_SPECS[0];
}

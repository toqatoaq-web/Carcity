import * as THREE from 'three';
import type { UpgradeLevels, VehicleSpec, WheelStyle } from './types';
import type { VehicleRig } from './vehicles';

let cachedCarbonTex: THREE.CanvasTexture | null = null;

/** Generates a crisp diagonal 2x2 twill carbon-fiber weave CanvasTexture (cached globally) */
export function getCarbonFiberTexture(): THREE.CanvasTexture {
  if (cachedCarbonTex) return cachedCarbonTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#111419';
    ctx.fillRect(0, 0, size, size);
    const cell = 16;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const alt = ((x / cell + y / cell) & 1) === 0;
        const grad = ctx.createLinearGradient(x, y, x + cell, y + cell);
        if (alt) {
          grad.addColorStop(0, '#1f242e');
          grad.addColorStop(0.5, '#353d4b');
          grad.addColorStop(1, '#141820');
        } else {
          grad.addColorStop(0, '#0f1218');
          grad.addColorStop(0.5, '#262d38');
          grad.addColorStop(1, '#0c0f14');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, cell - 1, cell - 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.needsUpdate = true;
  cachedCarbonTex = tex;
  return tex;
}

const CUSTOM_AERO_NAME = '__custom_aero_kit__';
const CUSTOM_WHEEL_OVERLAY_NAME = '__custom_wheel_overlay__';

/**
 * Applies saved paint color, finish (glossy / matte / carbon fiber), ride height,
 * aero kit (front splitter + rear GT/Pro spoiler), and wheel/rim styling directly
 * onto a live VehicleRig (works identically in Garage 3D Turntable and in-game Race!).
 */
export function applyVehicleCustomization(
  rig: VehicleRig,
  spec: VehicleSpec,
  upgrades: UpgradeLevels,
): void {
  const isTwoWheeler = spec.category === 'moto' || spec.category === 'bicycle';

  // 1) Paint Color & Surface Finish (Glossy / Matte / Carbon Fiber)
  const targetHex = upgrades.paintColor ?? spec.bodyColor;
  const finish = upgrades.paintFinish ?? (spec.id === 'range_rover' ? 'matte' : 'glossy');
  const mat = rig.paintMaterial;

  if (finish === 'carbon') {
    const cTex = getCarbonFiberTexture();
    mat.map = cTex;
    // Gently tint carbon weave with selected color (or dark neutral when default/black)
    const tint = new THREE.Color(targetHex).lerp(new THREE.Color('#ffffff'), 0.35);
    mat.color.copy(tint);
    mat.metalness = 0.52;
    mat.roughness = 0.38;
    mat.clearcoat = 0.65;
    mat.clearcoatRoughness = 0.25;
  } else if (finish === 'matte') {
    mat.map = null;
    mat.color.set(targetHex);
    mat.metalness = 0.22;
    mat.roughness = 0.68;
    mat.clearcoat = 0.0;
    mat.clearcoatRoughness = 0.9;
  } else {
    mat.map = null;
    mat.color.set(targetHex);
    mat.metalness = 0.78;
    mat.roughness = 0.16;
    mat.clearcoat = 1.0;
    mat.clearcoatRoughness = 0.06;
  }
  mat.needsUpdate = true;

  // 2) Suspension Ride Height (raises/lowers chassis relative to axles)
  const heightOffset =
    upgrades.rideHeight === 'low'
      ? isTwoWheeler
        ? -0.04
        : -0.08
      : upgrades.rideHeight === 'high'
      ? isTwoWheeler
        ? 0.05
        : 0.14
      : 0;
  rig.bodyGroup.position.y = heightOffset;

  // 3) Rear Spoiler & Front Splitter Aero Kit (cars & SUV)
  const existingAero = rig.bodyGroup.getObjectByName(CUSTOM_AERO_NAME);
  if (existingAero) {
    rig.bodyGroup.remove(existingAero);
    disposeGroupDeep(existingAero);
  }

  const aeroStyle = upgrades.aeroStyle ?? 'none';
  if (!isTwoWheeler && aeroStyle !== 'none') {
    const aeroGroup = new THREE.Group();
    aeroGroup.name = CUSTOM_AERO_NAME;

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x161a22,
      map: getCarbonFiberTexture(),
      roughness: 0.35,
      metalness: 0.5,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(targetHex),
      roughness: 0.28,
      metalness: 0.65,
    });

    const isSuv = spec.category === 'suv';
    const baseRearZ = isSuv ? 2.48 : spec.id === 'lamborghini_revuelto' ? 2.15 : spec.id === 'audi_r8' ? 2.08 : 2.18;
    const deckY = isSuv ? 2.08 : spec.id === 'lamborghini_revuelto' ? 0.94 : 0.98;
    const frontZ = isSuv ? -2.56 : spec.id === 'lamborghini_revuelto' ? -2.44 : -2.38;

    // Front Bumper Carbon Splitter + Side Canards
    const splitterW = isSuv ? 2.22 : 2.16;
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(splitterW, 0.055, 0.34), carbonMat);
    splitter.position.set(0, isSuv ? 0.44 : 0.22, frontZ);
    aeroGroup.add(splitter);

    if (aeroStyle === 'pro' || aeroStyle === 'gt') {
      const canardGeo = new THREE.BoxGeometry(0.18, 0.14, 0.26);
      const cL = new THREE.Mesh(canardGeo, carbonMat);
      cL.position.set(-splitterW * 0.52, isSuv ? 0.52 : 0.32, frontZ + 0.1);
      cL.rotation.z = 0.28;
      const cR = new THREE.Mesh(canardGeo, carbonMat);
      cR.position.set(splitterW * 0.52, isSuv ? 0.52 : 0.32, frontZ + 0.1);
      cR.rotation.z = -0.28;
      aeroGroup.add(cL, cR);
    }

    // Rear Spoiler / Wing
    if (aeroStyle === 'lip') {
      const lip = new THREE.Mesh(new THREE.BoxGeometry(isSuv ? 1.92 : 1.88, 0.08, 0.26), carbonMat);
      lip.position.set(0, deckY + 0.04, baseRearZ);
      lip.rotation.x = 0.22;
      aeroGroup.add(lip);
    } else if (aeroStyle === 'gt' || aeroStyle === 'pro') {
      const isPro = aeroStyle === 'pro';
      const wingW = isPro ? 2.38 : 2.1;
      const wingY = deckY + (isPro ? 0.5 : 0.38);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(wingW, 0.065, isPro ? 0.48 : 0.38), carbonMat);
      blade.position.set(0, wingY, baseRearZ + (isPro ? 0.08 : 0));
      blade.rotation.x = 0.18;
      aeroGroup.add(blade);

      // Painted wing endplates
      const plateGeo = new THREE.BoxGeometry(0.05, isPro ? 0.28 : 0.2, isPro ? 0.54 : 0.42);
      const pL = new THREE.Mesh(plateGeo, isPro ? accentMat : carbonMat);
      pL.position.set(-wingW * 0.5, wingY - 0.02, baseRearZ + (isPro ? 0.08 : 0));
      const pR = new THREE.Mesh(plateGeo, isPro ? accentMat : carbonMat);
      pR.position.set(wingW * 0.5, wingY - 0.02, baseRearZ + (isPro ? 0.08 : 0));
      aeroGroup.add(pL, pR);

      // Swan-neck uprights
      const stGeo = new THREE.BoxGeometry(0.07, wingY - deckY + 0.08, 0.18);
      const sL = new THREE.Mesh(stGeo, carbonMat);
      sL.position.set(-0.62, (wingY + deckY) * 0.5, baseRearZ - 0.04);
      const sR = new THREE.Mesh(stGeo, carbonMat);
      sR.position.set(0.62, (wingY + deckY) * 0.5, baseRearZ - 0.04);
      aeroGroup.add(sL, sR);

      if (isPro) {
        // Rear diffuser fins under bumper
        const finGeo = new THREE.BoxGeometry(0.05, 0.18, 0.32);
        [-0.58, -0.28, 0, 0.28, 0.58].forEach((fx) => {
          const fin = new THREE.Mesh(finGeo, carbonMat);
          fin.position.set(fx, isSuv ? 0.4 : 0.22, baseRearZ + 0.12);
          aeroGroup.add(fin);
        });
      }
    }

    rig.bodyGroup.add(aeroGroup);
  }

  // 4) Wheel & Rim Visual Styling (4 selectable styles for cars/SUV, rim tint for moto/bike)
  const wStyle: WheelStyle = upgrades.wheelStyle ?? 'sport';
  const rimPalette: Record<WheelStyle, { color: number; metalness: number; roughness: number; widthScale: number; radiusScale: number }> = {
    offroad: { color: 0x8b6f47, metalness: 0.55, roughness: 0.48, widthScale: 1.24, radiusScale: 1.09 },
    sport: { color: 0x8c97a8, metalness: 0.9, roughness: 0.2, widthScale: 1.0, radiusScale: 1.0 },
    mesh: { color: 0xc29b48, metalness: 0.88, roughness: 0.24, widthScale: 1.06, radiusScale: 1.02 },
    slick: { color: 0x1e2430, metalness: 0.82, roughness: 0.22, widthScale: 1.2, radiusScale: 1.04 },
  };
  const cfg = rimPalette[wStyle];

  for (const spin of rig.wheels) {
    // Clear previous wheel overlay ring
    const oldOv = spin.getObjectByName(CUSTOM_WHEEL_OVERLAY_NAME);
    if (oldOv) {
      spin.remove(oldOv);
      disposeGroupDeep(oldOv);
    }

    if (!isTwoWheeler) {
      spin.scale.set(cfg.widthScale, cfg.radiusScale, cfg.radiusScale);

      // Update rim spoke mesh colors while keeping tire dark rubber
      spin.children.forEach((child, idx) => {
        if (child instanceof THREE.Mesh && idx > 0) {
          const matRef = child.material as THREE.MeshStandardMaterial;
          if (matRef && matRef.color) {
            matRef.color.setHex(cfg.color);
            matRef.metalness = cfg.metalness;
            matRef.roughness = cfg.roughness;
            matRef.needsUpdate = true;
          }
        }
      });

      // Add distinctive visual style detail ring on outer face
      const ov = new THREE.Group();
      ov.name = CUSTOM_WHEEL_OVERLAY_NAME;
      const sideSign = (spin.parent?.position.x ?? 0) >= 0 ? 1 : -1;
      const faceX = sideSign * 0.165;

      if (wStyle === 'offroad') {
        // Chunky beadlock lug ring + deep bronze studs
        const lugMat = new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.95 });
        const lugGeo = new THREE.BoxGeometry(0.32, 0.08, 0.09);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const lug = new THREE.Mesh(lugGeo, lugMat);
          lug.position.set(0, Math.cos(a) * 0.37, Math.sin(a) * 0.37);
          lug.rotation.x = -a;
          ov.add(lug);
        }
      } else if (wStyle === 'mesh') {
        // Gold/bronze cross-mesh center dish ring
        const meshRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.22, 0.02, 8, 18),
          new THREE.MeshStandardMaterial({ color: 0xd4a84f, metalness: 0.9, roughness: 0.22 }),
        );
        meshRing.rotation.y = Math.PI / 2;
        meshRing.position.set(faceX, 0, 0);
        ov.add(meshRing);
      } else if (wStyle === 'slick') {
        // Iconic red/amber racing sidewall stripe
        const stripe = new THREE.Mesh(
          new THREE.TorusGeometry(0.31, 0.015, 6, 28),
          new THREE.MeshBasicMaterial({ color: 0xef4444 }),
        );
        stripe.rotation.y = Math.PI / 2;
        stripe.position.set(faceX, 0, 0);
        ov.add(stripe);
      }

      if (ov.children.length > 0) {
        spin.add(ov);
      }
    }
  }
}

function disposeGroupDeep(obj: THREE.Object3D): void {
  obj.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry?.dispose();
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((m) => {
        if (m) m.dispose();
      });
    }
  });
}

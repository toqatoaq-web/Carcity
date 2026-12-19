import * as THREE from 'three';
import { createGroundTexture, createRoadTexture } from './assets';
import type { TerrainType, VehicleSpec } from './types';
import { TERRAINS } from './storage';

export interface CarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  paintMaterial: THREE.MeshPhysicalMaterial;
  accentMaterial: THREE.MeshStandardMaterial;
  caliperMaterial: THREE.MeshStandardMaterial;
  brakeLightMaterial: THREE.MeshStandardMaterial;
  wheels: THREE.Object3D[];
  frontPivots: THREE.Object3D[];
  flameLeft: THREE.Mesh;
  flameRight: THREE.Mesh;
  flameInnerLeft: THREE.Mesh;
  flameInnerRight: THREE.Mesh;
  nitroGlow: THREE.PointLight;
  dispose: () => void;
}

export interface CharacterRig {
  root: THREE.Group;
  leftLegPivot: THREE.Object3D;
  rightLegPivot: THREE.Object3D;
  leftArmPivot: THREE.Object3D;
  rightArmPivot: THREE.Object3D;
  torsoGroup: THREE.Group;
  muzzleFlash: THREE.Mesh;
  muzzleLight: THREE.PointLight;
  dispose: () => void;
}

export interface TargetProp {
  id: number;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  baseY: number;
  x: number;
  z: number;
  active: boolean;
  respawnTimer: number;
  phase: number;
}

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface WorldBiomeHandle {
  group: THREE.Group;
  targets: TargetProp[];
  obstacles: ObstacleBox[];
  roadMaterial: THREE.MeshStandardMaterial;
  lampBulbMaterial: THREE.MeshStandardMaterial;
  lampPoolMaterial: THREE.MeshBasicMaterial;
  archGlowMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/**
 * Builds a composite multi-part supercar (bottom-center grounded at Y = 0, facing -Z).
 */
export function buildSupercar(spec: VehicleSpec, shadowTex: THREE.CanvasTexture): CarRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  // Materials with clear roughness & metalness contrast
  const paintMaterial = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.bodyColor),
      metalness: 0.72,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
  );

  const accentMaterial = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.accentColor),
      metalness: 0.55,
      roughness: 0.28,
      emissive: new THREE.Color(spec.accentColor),
      emissiveIntensity: 0.14,
    }),
  );

  const carbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.3,
      roughness: 0.62,
    }),
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x091322,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.86,
    }),
  );

  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      metalness: 0.96,
      roughness: 0.14,
    }),
  );

  const tireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x14171f,
      metalness: 0.05,
      roughness: 0.88,
    }),
  );

  const caliperMaterial = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.caliperColor),
      metalness: 0.35,
      roughness: 0.35,
    }),
  );

  const headlightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 2.4,
      roughness: 0.15,
    }),
  );

  const brakeLightMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xff2a2a,
      emissive: 0xef4444,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
  );

  // Soft contact shadow directly under car
  const shadowGeo = track(new THREE.PlaneGeometry(3.4, 6.2));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.y = 0.03;
  root.add(shadowMesh);

  // 1. Primary side-profile extruded chassis (facing -Z after rotateY)
  const profile = new THREE.Shape();
  profile.moveTo(-2.22, 0.28);
  profile.lineTo(-2.28, 0.56);
  profile.lineTo(-1.82, 0.72);
  profile.lineTo(-0.85, 0.86);
  profile.lineTo(-0.18, 1.24);
  profile.lineTo(0.88, 1.22);
  profile.lineTo(1.62, 0.88);
  profile.lineTo(2.18, 0.8);
  profile.lineTo(2.26, 0.44);
  profile.lineTo(2.05, 0.28);
  profile.closePath();

  const bodyGeo = track(
    new THREE.ExtrudeGeometry(profile, {
      depth: 1.84,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 3,
      curveSegments: 8,
    }),
  );
  bodyGeo.center();
  // Rotate so the nose (-X in shape space) points along -Z
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMaterial);
  bodyMesh.position.y = 0.74;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyGroup.add(bodyMesh);

  // 2. Carbon lower splitter & side skirts
  const lowerGeo = track(new THREE.BoxGeometry(2.08, 0.14, 4.58));
  const lowerMesh = new THREE.Mesh(lowerGeo, carbonMat);
  lowerMesh.position.set(0, 0.3, 0.0);
  lowerMesh.castShadow = true;
  bodyGroup.add(lowerMesh);

  // Accent racing stripe along hood and roof
  const stripeGeo = track(new THREE.BoxGeometry(0.28, 0.03, 3.85));
  const stripeMesh = new THREE.Mesh(stripeGeo, accentMaterial);
  stripeMesh.position.set(0, 1.28, 0.22);
  bodyGroup.add(stripeMesh);

  const hoodStripeGeo = track(new THREE.BoxGeometry(0.32, 0.03, 1.25));
  const hoodStripe = new THREE.Mesh(hoodStripeGeo, accentMaterial);
  hoodStripe.position.set(0, 0.85, -1.48);
  hoodStripe.rotation.x = 0.15;
  bodyGroup.add(hoodStripe);

  // 3. Tinted cockpit canopy glass
  const canopyGeo = track(new THREE.BoxGeometry(1.56, 0.42, 1.98));
  const canopyMesh = new THREE.Mesh(canopyGeo, glassMat);
  canopyMesh.position.set(0, 1.07, 0.16);
  canopyMesh.scale.set(1, 1, 1);
  bodyGroup.add(canopyMesh);

  const windshieldGeo = track(new THREE.PlaneGeometry(1.48, 0.72));
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.04, -0.84);
  windshield.rotation.x = -Math.PI / 3.2;
  bodyGroup.add(windshield);

  // 4. Side mirrors
  const mirrorGeo = track(new THREE.BoxGeometry(0.28, 0.1, 0.16));
  const mirrorL = new THREE.Mesh(mirrorGeo, paintMaterial);
  mirrorL.position.set(-1.08, 0.94, -0.58);
  const mirrorR = new THREE.Mesh(mirrorGeo, paintMaterial);
  mirrorR.position.set(1.08, 0.94, -0.58);
  bodyGroup.add(mirrorL, mirrorR);

  // 5. Rear GT Wing Spoiler
  const wingBladeGeo = track(new THREE.BoxGeometry(2.14, 0.07, 0.38));
  const wingBlade = new THREE.Mesh(wingBladeGeo, carbonMat);
  wingBlade.position.set(0, 1.38, 1.98);
  wingBlade.rotation.x = 0.14;
  wingBlade.castShadow = true;
  bodyGroup.add(wingBlade);

  const wingEndGeo = track(new THREE.BoxGeometry(0.05, 0.24, 0.46));
  const wingEndL = new THREE.Mesh(wingEndGeo, accentMaterial);
  wingEndL.position.set(-1.06, 1.36, 1.98);
  const wingEndR = new THREE.Mesh(wingEndGeo, accentMaterial);
  wingEndR.position.set(1.06, 1.36, 1.98);
  bodyGroup.add(wingEndL, wingEndR);

  const strutGeo = track(new THREE.BoxGeometry(0.08, 0.42, 0.18));
  const strutL = new THREE.Mesh(strutGeo, chromeMat);
  strutL.position.set(-0.56, 1.14, 1.94);
  const strutR = new THREE.Mesh(strutGeo, chromeMat);
  strutR.position.set(0.56, 1.14, 1.94);
  bodyGroup.add(strutL, strutR);

  // 6. Headlights & Rear LED taillight bar
  const hlGeo = track(new THREE.BoxGeometry(0.42, 0.1, 0.14));
  const hlLeft = new THREE.Mesh(hlGeo, headlightMat);
  hlLeft.position.set(-0.7, 0.62, -2.26);
  const hlRight = new THREE.Mesh(hlGeo, headlightMat);
  hlRight.position.set(0.7, 0.62, -2.26);
  bodyGroup.add(hlLeft, hlRight);

  const tlGeo = track(new THREE.BoxGeometry(1.76, 0.1, 0.08));
  const tailLight = new THREE.Mesh(tlGeo, brakeLightMaterial);
  tailLight.position.set(0, 0.72, 2.27);
  bodyGroup.add(tailLight);

  // 7. Dual chrome exhaust pipes + dynamic NOS flames
  const exhaustGeo = track(new THREE.CylinderGeometry(0.1, 0.11, 0.24, 14));
  exhaustGeo.rotateX(Math.PI / 2);
  const exhaustL = new THREE.Mesh(exhaustGeo, chromeMat);
  exhaustL.position.set(-0.46, 0.36, 2.28);
  const exhaustR = new THREE.Mesh(exhaustGeo, chromeMat);
  exhaustR.position.set(0.46, 0.36, 2.28);
  bodyGroup.add(exhaustL, exhaustR);

  const flameOuterGeo = track(new THREE.ConeGeometry(0.13, 1.45, 10));
  flameOuterGeo.rotateX(Math.PI / 2);
  flameOuterGeo.translate(0, 0, 0.72);
  const flameOuterMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const flameLeft = new THREE.Mesh(flameOuterGeo, flameOuterMat);
  flameLeft.position.set(-0.46, 0.36, 2.34);
  flameLeft.visible = false;
  const flameRight = new THREE.Mesh(flameOuterGeo, flameOuterMat);
  flameRight.position.set(0.46, 0.36, 2.34);
  flameRight.visible = false;
  bodyGroup.add(flameLeft, flameRight);

  const flameInnerGeo = track(new THREE.ConeGeometry(0.08, 0.9, 10));
  flameInnerGeo.rotateX(Math.PI / 2);
  flameInnerGeo.translate(0, 0, 0.45);
  const flameInnerMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const flameInnerLeft = new THREE.Mesh(flameInnerGeo, flameInnerMat);
  flameInnerLeft.position.set(-0.46, 0.36, 2.34);
  flameInnerLeft.visible = false;
  const flameInnerRight = new THREE.Mesh(flameInnerGeo, flameInnerMat);
  flameInnerRight.position.set(0.46, 0.36, 2.34);
  flameInnerRight.visible = false;
  bodyGroup.add(flameInnerLeft, flameInnerRight);

  const nitroGlow = new THREE.PointLight(0x38bdf8, 0, 9);
  nitroGlow.position.set(0, 0.55, 2.95);
  bodyGroup.add(nitroGlow);

  // 8. Four composite wheels (tire + rim + spoke + brake caliper)
  const tireGeo = track(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 20));
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 14));
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = track(new THREE.BoxGeometry(0.31, 0.06, 0.42));
  const caliperGeo = track(new THREE.BoxGeometry(0.14, 0.18, 0.16));

  const wheelPositions: { x: number; z: number; front: boolean }[] = [
    { x: -0.98, z: -1.42, front: true },
    { x: 0.98, z: -1.42, front: true },
    { x: -0.98, z: 1.42, front: false },
    { x: 0.98, z: 1.42, front: false },
  ];

  const wheels: THREE.Object3D[] = [];
  const frontPivots: THREE.Object3D[] = [];

  for (const wp of wheelPositions) {
    const pivot = new THREE.Group();
    pivot.position.set(wp.x, 0.38, wp.z);
    bodyGroup.add(pivot);
    if (wp.front) frontPivots.push(pivot);

    const spinGroup = new THREE.Group();
    pivot.add(spinGroup);
    wheels.push(spinGroup);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    const spokeA = new THREE.Mesh(spokeGeo, chromeMat);
    const spokeB = new THREE.Mesh(spokeGeo, chromeMat);
    spokeB.rotation.x = Math.PI / 2;
    const spokeC = new THREE.Mesh(spokeGeo, chromeMat);
    spokeC.rotation.x = Math.PI / 4;
    spinGroup.add(tire, rim, spokeA, spokeB, spokeC);

    const caliper = new THREE.Mesh(caliperGeo, caliperMaterial);
    caliper.position.set(wp.x > 0 ? -0.05 : 0.05, 0.06, 0.16);
    pivot.add(caliper);
  }

  return {
    root,
    bodyGroup,
    paintMaterial,
    accentMaterial,
    caliperMaterial,
    brakeLightMaterial,
    wheels,
    frontPivots,
    flameLeft,
    flameRight,
    flameInnerLeft,
    flameInnerRight,
    nitroGlow,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Builds an articulated composite third-person character (grounded at Y = 0, facing -Z).
 */
export function buildCharacter(shadowTex: THREE.CanvasTexture): CharacterRig {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xdba983, roughness: 0.65 }));
  const jacketMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52, metalness: 0.18 }));
  const accentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.32,
    }),
  );
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
  const shoeMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
  const visorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x020617, metalness: 0.9, roughness: 0.12 }),
  );
  const hairMat = track(new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 }));
  const gunMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.82, roughness: 0.28 }));

  // Contact shadow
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

  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.92;
  root.add(torsoGroup);

  // Legs
  const legGeo = track(new THREE.BoxGeometry(0.18, 0.78, 0.2));
  const shoeGeo = track(new THREE.BoxGeometry(0.2, 0.12, 0.32));

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.9, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.y = -0.39;
  leftLeg.castShadow = true;
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.82, -0.05);
  leftLegPivot.add(leftLeg, leftShoe);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.9, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.y = -0.39;
  rightLeg.castShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.82, -0.05);
  rightLegPivot.add(rightLeg, rightShoe);
  root.add(leftLegPivot, rightLegPivot);

  // Torso jacket + glowing trim
  const torsoGeo = track(new THREE.BoxGeometry(0.48, 0.58, 0.28));
  const torsoMesh = new THREE.Mesh(torsoGeo, jacketMat);
  torsoMesh.position.y = 0.29;
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  const collarGeo = track(new THREE.BoxGeometry(0.32, 0.1, 0.3));
  const collar = new THREE.Mesh(collarGeo, accentMat);
  collar.position.set(0, 0.58, 0);
  torsoGroup.add(collar);

  const stripeBackGeo = track(new THREE.BoxGeometry(0.08, 0.48, 0.03));
  const stripeBack = new THREE.Mesh(stripeBackGeo, accentMat);
  stripeBack.position.set(0, 0.29, 0.15);
  torsoGroup.add(stripeBack);

  // Head + sunglasses + hair
  const headGeo = track(new THREE.BoxGeometry(0.3, 0.3, 0.3));
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.set(0, 0.78, 0);
  headMesh.castShadow = true;
  torsoGroup.add(headMesh);

  const visorGeo = track(new THREE.BoxGeometry(0.31, 0.08, 0.08));
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 0.8, -0.14);
  torsoGroup.add(visor);

  const hairGeo = track(new THREE.BoxGeometry(0.32, 0.11, 0.32));
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.set(0, 0.94, 0.01);
  torsoGroup.add(hair);

  // Arms
  const armGeo = track(new THREE.BoxGeometry(0.15, 0.54, 0.16));
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.33, 0.54, 0);
  const leftArm = new THREE.Mesh(armGeo, jacketMat);
  leftArm.position.y = -0.22;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  torsoGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.33, 0.54, 0);
  const rightArm = new THREE.Mesh(armGeo, jacketMat);
  rightArm.position.y = -0.22;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  // Compact tactical blaster in right hand
  const gunBodyGeo = track(new THREE.BoxGeometry(0.08, 0.12, 0.32));
  const gunBody = new THREE.Mesh(gunBodyGeo, gunMat);
  gunBody.position.set(0, -0.42, -0.18);
  rightArmPivot.add(gunBody);

  const gunTipGeo = track(new THREE.BoxGeometry(0.06, 0.06, 0.08));
  const gunTip = new THREE.Mesh(gunTipGeo, accentMat);
  gunTip.position.set(0, -0.39, -0.36);
  rightArmPivot.add(gunTip);

  const flashGeo = track(new THREE.SphereGeometry(0.16, 8, 8));
  const flashMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const muzzleFlash = new THREE.Mesh(flashGeo, flashMat);
  muzzleFlash.position.set(0, -0.39, -0.46);
  muzzleFlash.visible = false;
  rightArmPivot.add(muzzleFlash);

  const muzzleLight = new THREE.PointLight(0xf59e0b, 0, 7);
  muzzleLight.position.set(0, -0.39, -0.5);
  rightArmPivot.add(muzzleLight);

  torsoGroup.add(rightArmPivot);

  return {
    root,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    torsoGroup,
    muzzleFlash,
    muzzleLight,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Generates the straight test road, surrounding biome scenery (via InstancedMesh),
 * checkpoint arches, and shootable targets for the active terrain type.
 */
export function buildWorldBiome(
  terrain: TerrainType,
  maxAnisotropy: number,
): WorldBiomeHandle {
  const cfg = TERRAINS[terrain];
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };
  const targets: TargetProp[] = [];
  const obstacles: ObstacleBox[] = [];

  const roadLength = 1800;
  const roadWidth = 22;

  // Extended ground plane so the outdoor world never looks like a floating box
  const groundTex = track(createGroundTexture(terrain, maxAnisotropy));
  const groundGeo = track(new THREE.PlaneGeometry(1600, roadLength + 1200));
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = track(
    new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: terrain === 'snow' ? 0.55 : 0.92,
      metalness: terrain === 'snow' ? 0.08 : 0.02,
    }),
  );
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.position.set(0, 0, -roadLength / 2 + 260);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Coastal ocean shimmer strips flanking the island causeway
  if (terrain === 'coast') {
    const seaGeo = track(new THREE.PlaneGeometry(1600, roadLength + 1200));
    seaGeo.rotateX(-Math.PI / 2);
    const seaMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x0284c7,
        roughness: 0.14,
        metalness: 0.18,
        clearcoat: 0.9,
      }),
    );
    const seaL = new THREE.Mesh(seaGeo, seaMat);
    seaL.position.set(-842, -0.35, -roadLength / 2 + 260);
    const seaR = new THREE.Mesh(seaGeo, seaMat);
    seaR.position.set(842, -0.35, -roadLength / 2 + 260);
    group.add(seaL, seaR);

    // Raise sand strip under the road slightly
    const sandGeo = track(new THREE.BoxGeometry(84, 0.4, roadLength + 600));
    const sandMat = track(new THREE.MeshStandardMaterial({ color: 0xdec899, roughness: 0.9 }));
    const sand = new THREE.Mesh(sandGeo, sandMat);
    sand.position.set(0, -0.18, -roadLength / 2 + 220);
    sand.receiveShadow = true;
    group.add(sand);
  }

  // Straight highway surface (+0.04 above ground to avoid Z-fighting)
  const roadTex = track(createRoadTexture(terrain, maxAnisotropy));
  const roadGeo = track(new THREE.PlaneGeometry(roadWidth, roadLength));
  roadGeo.rotateX(-Math.PI / 2);
  const roadMat = track(
    new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: terrain === 'snow' ? 0.34 : terrain === 'city' ? 0.68 : 0.88,
      metalness: terrain === 'snow' ? 0.18 : 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.position.set(0, 0.04, -roadLength / 2 + 120);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // Alternating racing curbs along both sides of the straight track
  const curbCount = Math.floor(roadLength / 8);
  const curbGeo = track(new THREE.BoxGeometry(1.1, 0.14, 7.6));
  const curbMat = track(new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05 }));
  const curbInst = new THREE.InstancedMesh(curbGeo, curbMat, curbCount * 2);
  const dummy = new THREE.Object3D();
  const colorA = new THREE.Color(cfg.curbA);
  const colorB = new THREE.Color(cfg.curbB);
  let idx = 0;
  for (let i = 0; i < curbCount; i++) {
    const z = 116 - i * 8;
    const c = i % 2 === 0 ? colorA : colorB;
    for (const side of [-1, 1]) {
      dummy.position.set(side * (roadWidth / 2 + 0.55), 0.08, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      curbInst.setMatrixAt(idx, dummy.matrix);
      curbInst.setColorAt(idx, c);
      idx++;
    }
  }
  curbInst.instanceMatrix.needsUpdate = true;
  if (curbInst.instanceColor) curbInst.instanceColor.needsUpdate = true;
  curbInst.computeBoundingSphere();
  curbInst.receiveShadow = true;
  group.add(curbInst);

  // Overhead starting / checkpoint arches
  const archPostGeo = track(new THREE.BoxGeometry(1.0, 9.5, 1.0));
  const archBeamGeo = track(new THREE.BoxGeometry(roadWidth + 4.5, 1.2, 1.2));
  const archMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 }));
  const archGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.curbA),
      emissive: new THREE.Color(cfg.curbA),
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }),
  );
  const glowStripGeo = track(new THREE.BoxGeometry(roadWidth + 2, 0.26, 1.32));
  for (const az of [-22, -260, -520, -780, -1040, -1300]) {
    const arch = new THREE.Group();
    arch.position.set(0, 0, az);
    const pL = new THREE.Mesh(archPostGeo, archMat);
    pL.position.set(-(roadWidth / 2 + 1.8), 4.75, 0);
    pL.castShadow = true;
    const pR = new THREE.Mesh(archPostGeo, archMat);
    pR.position.set(roadWidth / 2 + 1.8, 4.75, 0);
    pR.castShadow = true;
    const beam = new THREE.Mesh(archBeamGeo, archMat);
    beam.position.set(0, 9.3, 0);
    const strip = new THREE.Mesh(glowStripGeo, archGlowMat);
    strip.position.set(0, 8.75, 0);
    arch.add(pL, pR, beam, strip);
    group.add(arch);
  }

  // Biome-specific roadside instanced props
  if (terrain === 'city') {
    const bGeo = track(new THREE.BoxGeometry(1, 1, 1));
    const bMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.45,
        roughness: 0.42,
      }),
    );
    const bCount = 96;
    const bInst = new THREE.InstancedMesh(bGeo, bMat, bCount);
    const winColor = new THREE.Color();
    const tones = [0x16243d, 0x1e2f4f, 0x24344d, 0x101c31];
    for (let i = 0; i < bCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const z = 80 - row * 34 - ((i * 7) % 10);
      const w = 12 + ((i * 11) % 14);
      const d = 14 + ((i * 17) % 14);
      const h = 18 + ((i * 23) % 52);
      const x = side * (roadWidth / 2 + 16 + w / 2 + ((i * 5) % 12));
      dummy.position.set(x, h / 2, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      bInst.setMatrixAt(i, dummy.matrix);
      winColor.setHex(tones[i % tones.length]);
      bInst.setColorAt(i, winColor);
    }
    bInst.instanceMatrix.needsUpdate = true;
    if (bInst.instanceColor) bInst.instanceColor.needsUpdate = true;
    bInst.computeBoundingSphere();
    group.add(bInst);
  } else if (terrain === 'desert') {
    const rockGeo = track(new THREE.DodecahedronGeometry(1, 1));
    const rockMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0.02 }));
    const rCount = 92;
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rCount);
    const c = new THREE.Color();
    const tones = [0xb97a45, 0xa36434, 0xc98b55, 0x8f5228];
    for (let i = 0; i < rCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 90 - Math.floor(i / 2) * 36;
      const sx = 6 + ((i * 13) % 16);
      const sy = 4 + ((i * 19) % 18);
      const sz = 6 + ((i * 7) % 14);
      const x = side * (roadWidth / 2 + 12 + sx + ((i * 11) % 36));
      dummy.position.set(x, sy * 0.38, z);
      dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
      c.setHex(tones[i % tones.length]);
      rocks.setColorAt(i, c);
    }
    rocks.instanceMatrix.needsUpdate = true;
    if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
    rocks.computeBoundingSphere();
    group.add(rocks);
  } else if (terrain === 'coast') {
    // Stylized palm trunks & crowns
    const trunkGeo = track(new THREE.CylinderGeometry(0.18, 0.32, 7.2, 7));
    const trunkMat = track(new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.92 }));
    const crownGeo = track(new THREE.ConeGeometry(2.6, 2.2, 7));
    const crownMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 }));
    const pCount = 72;
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, pCount);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, pCount);
    const gColor = new THREE.Color();
    const greens = [0x15803d, 0x16a34a, 0x0f766e];
    for (let i = 0; i < pCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 80 - Math.floor(i / 2) * 44;
      const x = side * (roadWidth / 2 + 6.5 + ((i * 5) % 12));
      const scale = 0.85 + ((i * 17) % 35) / 100;
      dummy.position.set(x, 3.4 * scale, z);
      dummy.rotation.set(0, i * 0.7, side * -0.14);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + side * 0.55 * scale, 7.0 * scale, z);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.scale.set(scale * 1.15, scale * 0.85, scale * 1.15);
      dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
      gColor.setHex(greens[i % greens.length]);
      crowns.setColorAt(i, gColor);
    }
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    crowns.computeBoundingSphere();
    group.add(trunks, crowns);
  } else {
    // Snow & Mountains: alpine pine trees + distant snowy peaks
    const peakGeo = track(new THREE.ConeGeometry(28, 52, 6));
    const peakMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 }));
    const pineGeo = track(new THREE.ConeGeometry(2.1, 7.5, 6));
    const pineMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }));
    const peaks = new THREE.InstancedMesh(peakGeo, peakMat, 32);
    const pines = new THREE.InstancedMesh(pineGeo, pineMat, 76);
    const c = new THREE.Color();
    const pColors = [0x1e3a34, 0x264b43, 0x335c55];

    for (let i = 0; i < 32; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 80 - Math.floor(i / 2) * 95;
      const x = side * (roadWidth / 2 + 58 + ((i * 17) % 34));
      const s = 0.8 + ((i * 19) % 55) / 100;
      dummy.position.set(x, 22 * s, z);
      dummy.rotation.set(0, i * 0.5, 0);
      dummy.scale.set(s * 1.3, s, s);
      dummy.updateMatrix();
      peaks.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 76; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 75 - Math.floor(i / 2) * 40;
      const x = side * (roadWidth / 2 + 8 + ((i * 7) % 24));
      const s = 0.8 + ((i * 11) % 40) / 100;
      dummy.position.set(x, 3.6 * s, z);
      dummy.rotation.set(0, i, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      pines.setMatrixAt(i, dummy.matrix);
      c.setHex(pColors[i % pColors.length]);
      pines.setColorAt(i, c);
    }
    peaks.instanceMatrix.needsUpdate = true;
    pines.instanceMatrix.needsUpdate = true;
    if (pines.instanceColor) pines.instanceColor.needsUpdate = true;
    peaks.computeBoundingSphere();
    pines.computeBoundingSphere();
    group.add(peaks, pines);
  }

  // Shootable / collectable neon target beacons placed near the road shoulder
  // Great for both GTA on-foot shooting & driving side-by-side exploration!
  const targetStandGeo = track(new THREE.CylinderGeometry(0.18, 0.24, 1.35, 10));
  const targetStandMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.3 }));
  const targetOrbGeo = track(new THREE.OctahedronGeometry(0.72, 0));
  const targetOrbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.85,
      metalness: 0.35,
      roughness: 0.22,
    }),
  );

  const targetCoords: [number, number][] = [
    [6.5, -18],
    [-7.2, -36],
    [8.2, -58],
    [-6.5, -82],
    [7.5, -118],
    [-8.0, -162],
    [6.8, -220],
    [-7.5, -310],
  ];

  targetCoords.forEach(([tx, tz], i) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);
    const stand = new THREE.Mesh(targetStandGeo, targetStandMat);
    stand.position.y = 0.68;
    stand.castShadow = true;
    const orb = new THREE.Mesh(targetOrbGeo, targetOrbMat);
    orb.position.y = 2.0;
    tGroup.add(stand, orb);
    group.add(tGroup);

    targets.push({
      id: i,
      group: tGroup,
      hitMesh: orb,
      baseY: 2.0,
      x: tx,
      z: tz,
      active: true,
      respawnTimer: 0,
      phase: i * 1.15,
    });
  });

  // Low roadside barrier blocks for tactile collision feedback (wide off-lane)
  const barrierGeo = track(new THREE.BoxGeometry(2.2, 0.9, 1.0));
  const barrierMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55, metalness: 0.2 }),
  );
  const barrierSpots: [number, number][] = [
    [9.2, -95],
    [-9.2, -190],
    [9.0, -340],
    [-9.0, -480],
  ];
  for (const [bx, bz] of barrierSpots) {
    const mesh = new THREE.Mesh(barrierGeo, barrierMat);
    mesh.position.set(bx, 0.45, bz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    obstacles.push({
      minX: bx - 1.1,
      maxX: bx + 1.1,
      minZ: bz - 0.5,
      maxZ: bz + 0.5,
    });
  }

  // Roadside street lamps & soft asphalt glow pools (active in night/stormy/sunset across ALL biomes!)
  const poleGeo = track(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 8));
  const lampPoleMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.35 }));
  const bulbGeo = track(new THREE.BoxGeometry(1.45, 0.18, 0.48));
  const lampBulbMaterial = track(
    new THREE.MeshStandardMaterial({
      color: terrain === 'city' ? 0xe0f2fe : 0xfef3c7,
      emissive: terrain === 'city' ? 0x7dd3fc : 0xfbbf24,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    }),
  );

  // Soft radial pool canvas texture for glowing road illumination under lamps at night
  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = 128;
  poolCanvas.height = 128;
  const pCtx = poolCanvas.getContext('2d');
  if (pCtx) {
    const pg = pCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    pg.addColorStop(0, terrain === 'city' ? 'rgba(186,230,253,0.95)' : 'rgba(253,230,138,0.95)');
    pg.addColorStop(0.45, terrain === 'city' ? 'rgba(56,189,248,0.38)' : 'rgba(245,158,11,0.36)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    pCtx.fillStyle = pg;
    pCtx.fillRect(0, 0, 128, 128);
  }
  const poolTex = track(new THREE.CanvasTexture(poolCanvas));
  const poolGeo = track(new THREE.PlaneGeometry(11.5, 11.5));
  poolGeo.rotateX(-Math.PI / 2);
  const lampPoolMaterial = track(
    new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );

  const lCount = terrain === 'city' ? 60 : 40;
  const stepZ = terrain === 'city' ? 52 : 76;
  const poles = new THREE.InstancedMesh(poleGeo, lampPoleMat, lCount);
  const bulbs = new THREE.InstancedMesh(bulbGeo, lampBulbMaterial, lCount);
  const pools = new THREE.InstancedMesh(poolGeo, lampPoolMaterial, lCount);
  for (let i = 0; i < lCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 84 - Math.floor(i / 2) * stepZ;
    const px = side * (roadWidth / 2 + 2.1);
    dummy.position.set(px, 3.8, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px - side * 0.65, 7.6, z);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px - side * 4.2, 0.07, z);
    dummy.updateMatrix();
    pools.setMatrixAt(i, dummy.matrix);
  }
  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  pools.instanceMatrix.needsUpdate = true;
  poles.computeBoundingSphere();
  bulbs.computeBoundingSphere();
  pools.computeBoundingSphere();
  group.add(poles, bulbs, pools);

  return {
    group,
    targets,
    obstacles,
    roadMaterial: roadMat,
    lampBulbMaterial,
    lampPoolMaterial,
    archGlowMaterial: archGlowMat,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

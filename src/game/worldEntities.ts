import * as THREE from 'three';

export interface GateEntity {
  index: number;
  x: number;
  z: number;
  group: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  passed: boolean;
  dispose: () => void;
}

export interface GangEnemyEntity {
  id: number;
  group: THREE.Group;
  markerMesh: THREE.Mesh;
  hpBarFill: THREE.Mesh;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  rightArm: THREE.Object3D;
  hp: number;
  maxHp: number;
  alive: boolean;
  pos: THREE.Vector3;
  baseX: number;
  baseZ: number;
  patrolPhase: number;
  fireCooldown: number;
  hitFlash: number;
  torsoMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export interface PedestrianEntity {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  pos: THREE.Vector3;
  dir: number;
  speed: number;
  phase: number;
  dispose: () => void;
}

export interface EnemyVehicleEntity {
  id: number;
  group: THREE.Group;
  markerMesh: THREE.Mesh;
  hpBarFill: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  hp: number;
  maxHp: number;
  alive: boolean;
  pos: THREE.Vector3;
  speed: number;
  patrolZMin: number;
  patrolZMax: number;
  dir: number;
  fireCooldown: number;
  hitFlash: number;
  dispose: () => void;
}

export function buildGateMesh(index: number, x: number, z: number): GateEntity {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T): T => {
    disposables.push(o);
    return o;
  };

  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    }),
  );

  // Overhead arch + vertical side pillars
  const pillarGeo = track(new THREE.BoxGeometry(0.65, 6.2, 0.65));
  const pillarMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 }));
  const pL = new THREE.Mesh(pillarGeo, pillarMat);
  pL.position.set(-5.2, 3.1, 0);
  const pR = new THREE.Mesh(pillarGeo, pillarMat);
  pR.position.set(5.2, 3.1, 0);

  const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(11.1, 0.85, 0.9)), pillarMat);
  topBar.position.set(0, 6.4, 0);

  const beaconStrip = new THREE.Mesh(track(new THREE.BoxGeometry(9.8, 0.45, 0.96)), ringMat);
  beaconStrip.position.set(0, 6.4, 0);

  const portalRing = new THREE.Mesh(track(new THREE.TorusGeometry(4.2, 0.22, 8, 28, Math.PI)), ringMat);
  portalRing.position.set(0, 0.2, 0);

  const groundStrip = new THREE.Mesh(track(new THREE.PlaneGeometry(10.0, 1.8)), ringMat);
  groundStrip.rotation.x = -Math.PI / 2;
  groundStrip.position.set(0, 0.06, 0);

  group.add(pL, pR, topBar, beaconStrip, portalRing, groundStrip);

  return {
    index,
    x,
    z,
    group,
    ringMat,
    passed: false,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export function buildGangEnemyMesh(id: number, x: number, z: number): GangEnemyEntity {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T): T => {
    disposables.push(o);
    return o;
  };

  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xc99672, roughness: 0.7 }));
  const torsoMat = track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.2 }));
  const redAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: new THREE.Color(0xdc2626),
      emissiveIntensity: 0.9,
      roughness: 0.35,
    }),
  );
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8 }));
  const gunMat = track(new THREE.MeshStandardMaterial({ color: 0x52525b, metalness: 0.85, roughness: 0.25 }));

  const legGeo = track(new THREE.BoxGeometry(0.18, 0.78, 0.2));
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.88, 0);
  const lMesh = new THREE.Mesh(legGeo, pantsMat);
  lMesh.position.y = -0.39;
  leftLeg.add(lMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.88, 0);
  const rMesh = new THREE.Mesh(legGeo, pantsMat);
  rMesh.position.y = -0.39;
  rightLeg.add(rMesh);

  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.6, 0.3)), torsoMat);
  torso.position.y = 1.22;
  torso.castShadow = true;

  const bandana = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.12, 0.32)), redAccent);
  bandana.position.y = 1.38;

  const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.32, 0.32)), skinMat);
  head.position.y = 1.7;

  const mask = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.14, 0.34)), redAccent);
  mask.position.y = 1.65;

  const armGeo = track(new THREE.BoxGeometry(0.15, 0.52, 0.16));
  const leftArm = new THREE.Mesh(armGeo, torsoMat);
  leftArm.position.set(-0.34, 1.25, 0);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 1.44, 0);
  const rArmMesh = new THREE.Mesh(armGeo, torsoMat);
  rArmMesh.position.y = -0.22;
  const gun = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.1, 0.42)), gunMat);
  gun.position.set(0, -0.34, -0.22);
  rightArm.add(rArmMesh, gun);
  rightArm.rotation.x = Math.PI / 2.2;

  // Unmistakable RED overhead diamond badge marker to distinguish armed gang enemies from civilians!
  const markerMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xff2233,
      side: THREE.DoubleSide,
    }),
  );
  const markerMesh = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.28, 0)), markerMat);
  markerMesh.position.set(0, 2.55, 0);

  // Floating mini health bar background + fill
  const hpBg = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.9, 0.12)),
    track(new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })),
  );
  hpBg.position.set(0, 2.15, 0);
  const hpBarFill = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.84, 0.08)),
    track(new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })),
  );
  hpBarFill.position.set(0, 2.15, 0.01);

  group.add(leftLeg, rightLeg, torso, bandana, head, mask, leftArm, rightArm, markerMesh, hpBg, hpBarFill);

  return {
    id,
    group,
    markerMesh,
    hpBarFill,
    leftLeg,
    rightLeg,
    rightArm,
    hp: 95,
    maxHp: 95,
    alive: true,
    pos: new THREE.Vector3(x, 0, z),
    baseX: x,
    baseZ: z,
    patrolPhase: id * 1.4,
    fireCooldown: 1.4 + id * 0.4,
    hitFlash: 0,
    torsoMat,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export function buildPedestrianMesh(x: number, z: number, colorHex: string, dir: number): PedestrianEntity {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T): T => {
    disposables.push(o);
    return o;
  };

  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xdfb18d, roughness: 0.72 }));
  const shirtMat = track(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.65 }));
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 }));

  const legGeo = track(new THREE.BoxGeometry(0.16, 0.74, 0.17));
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.12, 0.84, 0);
  const lMesh = new THREE.Mesh(legGeo, pantsMat);
  lMesh.position.y = -0.37;
  leftLeg.add(lMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.12, 0.84, 0);
  const rMesh = new THREE.Mesh(legGeo, pantsMat);
  rMesh.position.y = -0.37;
  rightLeg.add(rMesh);

  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.56, 0.26)), shirtMat);
  torso.position.y = 1.15;

  const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.28, 0.28)), skinMat);
  head.position.y = 1.6;

  group.add(leftLeg, rightLeg, torso, head);
  group.rotation.y = dir > 0 ? Math.PI : 0;

  return {
    group,
    leftLeg,
    rightLeg,
    pos: new THREE.Vector3(x, 0, z),
    dir,
    speed: 1.8 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export function buildEnemyVehicleMesh(
  id: number,
  x: number,
  z: number,
  patrolZMin: number,
  patrolZMax: number,
): EnemyVehicleEntity {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T): T => {
    disposables.push(o);
    return o;
  };

  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const bodyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x262930,
      metalness: 0.68,
      roughness: 0.38,
    }),
  );
  const redStripeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: new THREE.Color(0x991b1b),
      emissiveIntensity: 0.6,
      roughness: 0.35,
    }),
  );
  const tireMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }));
  const glassMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1 }));

  const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.85, 4.4)), bodyMat);
  chassis.position.y = 0.78;
  chassis.castShadow = true;

  const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(1.88, 0.72, 2.3)), bodyMat);
  cabin.position.set(0, 1.48, 0.15);

  const glass = new THREE.Mesh(track(new THREE.BoxGeometry(1.92, 0.45, 2.0)), glassMat);
  glass.position.set(0, 1.48, 0.15);

  const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.16, 0.18, 4.45)), redStripeMat);
  stripe.position.y = 0.88;

  const wheelGeo = track(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 12));
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelCoords = [
    [-1.02, 0.42, -1.35],
    [1.02, 0.42, -1.35],
    [-1.02, 0.42, 1.35],
    [1.02, 0.42, 1.35],
  ];
  for (const [wx, wy, wz] of wheelCoords) {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, wy, wz);
    group.add(w);
  }

  // Prominent RED overhead diamond target marker + wide HP bar
  const markerMesh = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.55, 0)),
    track(new THREE.MeshBasicMaterial({ color: 0xff2233 })),
  );
  markerMesh.position.set(0, 3.2, 0);

  const hpBg = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.2, 0.24)),
    track(new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })),
  );
  hpBg.position.set(0, 2.45, 0);
  const hpBarFill = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.1, 0.16)),
    track(new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })),
  );
  hpBarFill.position.set(0, 2.45, 0.02);

  group.add(chassis, cabin, glass, stripe, markerMesh, hpBg, hpBarFill);

  return {
    id,
    group,
    markerMesh,
    hpBarFill,
    bodyMat,
    hp: 220,
    maxHp: 220,
    alive: true,
    pos: new THREE.Vector3(x, 0, z),
    speed: 6.5 + (id % 2) * 2.5,
    patrolZMin,
    patrolZMax,
    dir: id % 2 === 0 ? -1 : 1,
    fireCooldown: 2.2 + id * 0.6,
    hitFlash: 0,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

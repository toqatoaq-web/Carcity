import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createContactShadowTexture, createSkyTexture } from './assets';
import { GameAudio } from './audio';
import { GyroController } from './controls/gyro';
import { KeyboardController } from './controls/keyboard';
import { createEmptyInput, type CombinedInputState } from './controls/types';
import { buildWorldBiome, type WorldBiomeHandle } from './models';
import { buildCharacter3D, type DriverRig } from './characters';
import { buildVehicle3D, type VehicleRig } from './vehicles';
import { applyVehicleCustomization } from './vehicleCustomization';
import { buildWeapon3D, getWeaponSpec, WEAPON_SPECS, type WeaponRig } from './weapons';
import {
  buildEnemyVehicleMesh,
  buildGangEnemyMesh,
  buildGateMesh,
  buildPedestrianMesh,
  type EnemyVehicleEntity,
  type GangEnemyEntity,
  type GateEntity,
  type PedestrianEntity,
} from './worldEntities';
import { getMissionById, getNextMissionId } from './missions';
import { getCharacterSpec, getVehicleSpec, getVehicleUpgrades, TERRAINS } from './storage';
import { WEATHER_CONFIGS, WeatherSystem3D } from './weather';
import type {
  ControlMode,
  HudSnapshot,
  MissionDefinition,
  PlayMode,
  SaveData,
  ScreenMode,
  TerrainType,
  WeaponId,
  WeatherType,
} from './types';

interface Projectile {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  damage: number;
  vehicleDamageMult: number;
  blastRadius: number;
  gravityArc: number;
  fromEnemy: boolean;
  mat: THREE.MeshBasicMaterial;
  geo: THREE.SphereGeometry;
}

interface ExplosionFx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  maxScale: number;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

// Module-scope reusable math helpers (zero GC inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onCashEarned: (amount: number, totalDistanceKmDelta: number, bestSpeed: number, bestDrift: number) => void;
  onMissionComplete: (missionId: string, rewardCash: number) => void;
  onWeaponChange?: (weaponId: WeaponId) => void;
  onPauseRequest: () => void;
}

export class GameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private isSoftwareGl = false;

  private shadowTex!: THREE.CanvasTexture;
  private skyTex: THREE.CanvasTexture | null = null;
  private car!: VehicleRig;
  private currentVehicleId: string;
  private lastCustomizationSig = '';
  private currentCharacterId: string;
  private currentWeaponId: WeaponId;
  private character!: DriverRig;
  private activeWeaponRig: WeaponRig | null = null;
  private riderRig: DriverRig | null = null;
  private biome: WorldBiomeHandle | null = null;
  private weatherSystem: WeatherSystem3D | null = null;
  private headlightGroup: THREE.Group | null = null;
  private headlightSpots: THREE.SpotLight[] = [];
  private headlightBeamMat: THREE.MeshBasicMaterial | null = null;
  private missionEntitiesGroup!: THREE.Group;
  private gates: GateEntity[] = [];
  private gangEnemies: GangEnemyEntity[] = [];
  private pedestrians: PedestrianEntity[] = [];
  private enemyVehicles: EnemyVehicleEntity[] = [];
  private escapeBeacon: THREE.Mesh | null = null;
  private nextMissionIdToOffer: string | null = null;

  private audio = new GameAudio();
  private keyboard: KeyboardController;
  readonly gyro: GyroController;
  readonly input: CombinedInputState = createEmptyInput();

  // Game state
  private save: SaveData;
  private screenMode: ScreenMode = 'menu';
  private playMode: PlayMode = 'driving';
  private terrain: TerrainType;
  private weather: WeatherType;
  private controlMode: ControlMode;
  private sniperZoom = false;

  // Health state
  private playerHealth = 100;
  private playerMaxHealth = 100;
  private vehicleHealth = 120;
  private vehicleMaxHealth = 120;

  // Vehicle physics state
  private carPos = new THREE.Vector3(0, 0, 8);
  private carVel = new THREE.Vector3(0, 0, 0);
  private carYaw = 0; // 0 faces -Z
  private steerAngle = 0;
  private wheelSpin = 0;
  private pedalPhase = 0;
  private nitro = 100;
  private driftPoints = 0;
  private speedScoreAccum = 0;
  private currentDriftRun = 0;
  private driftBankTimer = 0;
  private speedKmh = 0;
  private shakeIntensity = 0;

  // Character physics state
  private charPos = new THREE.Vector3(-2.6, 0, 8);
  private charYaw = 0;
  private charCamYaw = 0;
  private charCamPitch = 0.22;
  private charWalkCycle = 0;
  private shootCooldown = 0;
  private muzzleTimer = 0;
  private recoilKick = 0;

  // Camera smoothing
  private camPos = new THREE.Vector3(0, 4.5, 18);
  private camLook = new THREE.Vector3(0, 1.2, 0);
  private menuOrbitAngle = 0.6;
  private currentFov = 62;

  // Dynamic FX pools
  private projectiles: Projectile[] = [];
  private explosions: ExplosionFx[] = [];
  private particles: BurstParticle[] = [];
  private projGeo!: THREE.SphereGeometry;
  private projMat!: THREE.MeshBasicMaterial;
  private enemyProjMat!: THREE.MeshBasicMaterial;
  private explosionGeo!: THREE.SphereGeometry;
  private partGeo!: THREE.BoxGeometry;
  private dustMat!: THREE.MeshBasicMaterial;
  private sparkMat!: THREE.MeshBasicMaterial;

  // Mission tracking
  private activeMission: MissionDefinition | null = null;
  private missionProgress = 0;
  private missionTimeRemaining = 0;
  private missionCompleted = false;
  private missionFailed = false;
  private missionFailReason: string | undefined;
  private missionPhaseHint: string | undefined;
  private gangAllCleared = false;
  private nextGateIdx = 0;
  private distanceAccumMeters = 0;

  // Toast
  private toast: HudSnapshot['toast'] = null;
  private toastTimer = 0;
  private toastSeq = 1;
  private webglError: string | null = null;

  // Loop tracking
  private frameId = 0;
  private disposed = false;
  private lastTimeMs = 0;
  private hudEmitAccum = 0;
  private statsFlushAccum = 0;
  private pendingDistMeters = 0;
  private maxSessionSpeed = 0;
  private maxSessionDrift = 0;

  private boundResize: () => void;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;

  constructor(container: HTMLElement, initialSave: SaveData, callbacks: EngineCallbacks) {
    this.container = container;
    this.save = initialSave;
    this.callbacks = callbacks;
    this.terrain = initialSave.selectedTerrain;
    this.weather = initialSave.selectedWeather ?? 'day';
    this.controlMode = initialSave.controlMode;
    this.currentVehicleId = initialSave.selectedVehicleId;
    this.currentCharacterId = initialSave.selectedCharacterId;
    this.currentWeaponId = initialSave.selectedWeaponId || 'assault_rifle';
    this.resetHealthForVehicle(this.currentVehicleId);
    this.audio.setEnabled(initialSave.audioEnabled);

    this.gyro = new GyroController();
    this.gyro.setSensitivity(initialSave.gyroSensitivity);

    this.keyboard = new KeyboardController({
      onToggleVehicle: () => {
        if (this.screenMode === 'playing') this.toggleVehicleMode();
      },
      onPause: () => {
        if (this.screenMode === 'playing' || this.screenMode === 'paused') {
          this.callbacks.onPauseRequest();
        }
      },
      onResetCar: () => {
        if (this.screenMode === 'playing' && this.playMode === 'driving') {
          this.resetVehicleToTrack();
        }
      },
      onSelectWeaponIndex: (index) => {
        const w = WEAPON_SPECS[index];
        if (w) this.setWeapon(w.id, true);
      },
      onCycleWeapon: () => {
        this.cycleWeapon();
      },
      onToggleZoom: () => {
        if (this.screenMode === 'playing' && this.playMode === 'on_foot') {
          this.toggleSniperZoom();
        }
      },
    });

    this.boundResize = () => this.handleResize();
    this.boundContextLost = (e) => {
      e.preventDefault();
      this.webglError = 'تم فقدان سياق الرسوميات ثلاثية الأبعاد مؤقتاً.';
      this.emitHud();
    };
    this.boundContextRestored = () => {
      this.webglError = null;
      this.emitHud();
    };

    try {
      this.initThree();
      this.lastTimeMs = performance.now();
      this.tick(this.lastTimeMs);
    } catch {
      this.webglError = 'تعذر تهيئة WebGL على هذا الجهاز. تأكد من تفعيل تسريع الرسوميات.';
      this.emitHud();
    }
  }

  private detectSoftwareGl(): boolean {
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private initThree(): void {
    this.isSoftwareGl = this.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = TERRAINS[this.terrain].exposure;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.addEventListener('webglcontextlost', this.boundContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.boundContextRestored);

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // Studio environment map for crisp metallic car reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.2, 650);
    this.camera.position.copy(this.camPos);

    // Three-point warm/cool outdoor lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x1e293b, 1.15);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe4b5, 2.2);
    this.sunLight.position.set(28, 46, 26);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 160;
    const d = 42;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    this.rimLight.position.set(-22, 16, -28);
    this.scene.add(this.rimLight);

    this.shadowTex = createContactShadowTexture();

    // Shared FX geometries & materials
    this.projGeo = new THREE.SphereGeometry(0.16, 8, 8);
    this.projMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.enemyProjMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    this.explosionGeo = new THREE.SphereGeometry(1, 14, 12);
    this.partGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    this.dustMat = new THREE.MeshBasicMaterial({ color: 0xd6d3d1, transparent: true, opacity: 0.65 });
    this.sparkMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.9 });

    this.missionEntitiesGroup = new THREE.Group();
    this.scene.add(this.missionEntitiesGroup);

    // Car / SUV / Moto / Bicycle rig + mounted rider if two-wheeler
    const spec = getVehicleSpec(this.save.selectedVehicleId);
    this.currentVehicleId = spec.id;
    this.car = buildVehicle3D(spec, this.shadowTex);
    const initUp = getVehicleUpgrades(this.save, spec.id);
    applyVehicleCustomization(this.car, spec, initUp);
    this.lastCustomizationSig = JSON.stringify(initUp);
    this.car.root.position.copy(this.carPos);
    this.scene.add(this.car.root);
    this.attachVehicleHeadlights();

    const charSpec = getCharacterSpec(this.save.selectedCharacterId);
    this.currentCharacterId = charSpec.id;
    this.character = buildCharacter3D(charSpec, this.shadowTex);
    this.character.root.visible = false;
    this.scene.add(this.character.root);
    this.attachActiveWeaponToCharacter();

    this.syncMountedRider();

    this.weatherSystem = new WeatherSystem3D(this.scene);
    this.applyTerrain(this.terrain, false);
    this.applyWeather(this.weather, false);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.boundResize);
  }

  private handleResize(): void {
    if (!this.renderer || !this.camera) return;
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  updateSave(nextSave: SaveData): void {
    const prevVehicle = this.save.selectedVehicleId;
    const prevChar = this.save.selectedCharacterId;
    const prevWeapon = this.save.selectedWeaponId;
    const prevTerrain = this.save.selectedTerrain;
    const prevWeather = this.save.selectedWeather;
    this.save = nextSave;
    this.audio.setEnabled(nextSave.audioEnabled);
    this.gyro.setSensitivity(nextSave.gyroSensitivity);
    this.setControlMode(nextSave.controlMode);

    if (prevVehicle !== nextSave.selectedVehicleId || this.currentVehicleId !== nextSave.selectedVehicleId) {
      this.rebuildActiveVehicle(nextSave.selectedVehicleId);
    } else if (this.car) {
      const nextSpec = getVehicleSpec(nextSave.selectedVehicleId);
      const nextUp = getVehicleUpgrades(nextSave, nextSpec.id);
      const sig = JSON.stringify(nextUp);
      if (sig !== this.lastCustomizationSig) {
        this.lastCustomizationSig = sig;
        applyVehicleCustomization(this.car, nextSpec, nextUp);
      }
    }
    if (prevChar !== nextSave.selectedCharacterId || this.currentCharacterId !== nextSave.selectedCharacterId) {
      this.rebuildActiveCharacter(nextSave.selectedCharacterId);
    }
    if (prevWeapon !== nextSave.selectedWeaponId || this.currentWeaponId !== nextSave.selectedWeaponId) {
      this.setWeapon(nextSave.selectedWeaponId, false);
    }
    if (prevTerrain !== nextSave.selectedTerrain) {
      this.applyTerrain(nextSave.selectedTerrain, true);
    }
    if (prevWeather !== nextSave.selectedWeather) {
      this.applyWeather(nextSave.selectedWeather, true);
    }
  }

  private resetHealthForVehicle(vehicleId: string): void {
    const spec = getVehicleSpec(vehicleId);
    this.vehicleMaxHealth = Math.round(100 * Math.max(0.6, spec.durability));
    this.vehicleHealth = this.vehicleMaxHealth;
    this.playerMaxHealth = 100;
    this.playerHealth = this.playerMaxHealth;
  }

  private attachActiveWeaponToCharacter(): void {
    if (!this.character) return;
    // Hide the legacy placeholder blaster meshes inside character.gunGroup
    for (const child of this.character.gunGroup.children) {
      child.visible = false;
    }
    if (this.activeWeaponRig) {
      if (this.activeWeaponRig.root.parent) {
        this.activeWeaponRig.root.parent.remove(this.activeWeaponRig.root);
      }
      this.activeWeaponRig.dispose();
      this.activeWeaponRig = null;
    }
    const spec = getWeaponSpec(this.currentWeaponId);
    const rig = buildWeapon3D(spec);
    this.character.rightArmPivot.add(rig.root);
    this.activeWeaponRig = rig;
  }

  setWeapon(weaponId: WeaponId, announce = true): void {
    this.currentWeaponId = weaponId;
    this.save = { ...this.save, selectedWeaponId: weaponId };
    if (weaponId !== 'sniper') {
      this.sniperZoom = false;
    }
    this.attachActiveWeaponToCharacter();
    if (announce) {
      const spec = getWeaponSpec(weaponId);
      this.pushToast(`تم تجهيز: ${spec.name}`, 'info');
      this.callbacks.onWeaponChange?.(weaponId);
    }
    this.emitHud();
  }

  cycleWeapon(): void {
    const idx = WEAPON_SPECS.findIndex((w) => w.id === this.currentWeaponId);
    const next = WEAPON_SPECS[(idx + 1) % WEAPON_SPECS.length];
    this.setWeapon(next.id, true);
  }

  toggleSniperZoom(): void {
    if (this.currentWeaponId !== 'sniper') {
      this.sniperZoom = false;
      return;
    }
    this.sniperZoom = !this.sniperZoom;
    this.emitHud();
  }

  setSniperZoom(active: boolean): void {
    this.sniperZoom = this.currentWeaponId === 'sniper' ? active : false;
    this.emitHud();
  }

  private rebuildActiveVehicle(vehicleId: string): void {
    if (!this.scene || !this.shadowTex) return;
    this.detachMountedRider();
    if (this.car) {
      this.scene.remove(this.car.root);
      this.car.dispose();
    }
    const spec = getVehicleSpec(vehicleId);
    this.currentVehicleId = spec.id;
    this.resetHealthForVehicle(spec.id);
    this.car = buildVehicle3D(spec, this.shadowTex);
    const activeUp = getVehicleUpgrades(this.save, spec.id);
    applyVehicleCustomization(this.car, spec, activeUp);
    this.lastCustomizationSig = JSON.stringify(activeUp);
    this.car.root.position.copy(this.carPos);
    this.car.root.rotation.y = this.carYaw;
    this.scene.add(this.car.root);
    this.attachVehicleHeadlights();
    this.syncMountedRider();
  }

  private detachVehicleHeadlights(): void {
    if (this.headlightGroup) {
      if (this.headlightGroup.parent) this.headlightGroup.parent.remove(this.headlightGroup);
      this.headlightGroup.traverse((n) => {
        if (n instanceof THREE.Mesh) {
          n.geometry?.dispose();
        }
      });
      this.headlightGroup = null;
    }
    this.headlightSpots = [];
    if (this.headlightBeamMat) {
      this.headlightBeamMat.dispose();
      this.headlightBeamMat = null;
    }
  }

  private attachVehicleHeadlights(): void {
    this.detachVehicleHeadlights();
    if (!this.car) return;

    const spec = getVehicleSpec(this.currentVehicleId);
    const isTwo = spec.category === 'moto' || spec.category === 'bicycle';
    const grp = new THREE.Group();

    const offsets = isTwo ? [0] : [-0.68, 0.68];
    const zFront = isTwo ? -0.95 : -2.28;
    const yFront = isTwo ? 0.78 : spec.category === 'suv' ? 0.92 : 0.66;

    // Soft additive ground light cones for crisp headlight visibility across all GPUs
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 64;
    beamCanvas.height = 128;
    const bCtx = beamCanvas.getContext('2d');
    if (bCtx) {
      const grad = bCtx.createLinearGradient(0, 128, 0, 0);
      grad.addColorStop(0, 'rgba(224,242,254,0.85)');
      grad.addColorStop(0.35, 'rgba(186,230,253,0.42)');
      grad.addColorStop(1, 'rgba(186,230,253,0)');
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.moveTo(22, 128);
      bCtx.lineTo(42, 128);
      bCtx.lineTo(64, 0);
      bCtx.lineTo(0, 0);
      bCtx.closePath();
      bCtx.fill();
    }
    const beamTex = new THREE.CanvasTexture(beamCanvas);
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    });
    this.headlightBeamMat = beamMat;

    const beamLen = isTwo ? 12 : 16;
    const beamW = isTwo ? 3.2 : 4.2;
    const beamGeo = new THREE.PlaneGeometry(beamW, beamLen);
    beamGeo.rotateX(-Math.PI / 2);

    for (const ox of offsets) {
      const spot = new THREE.SpotLight(0xfff4d6, 0, 38, Math.PI / 5.2, 0.52, 1.35);
      spot.position.set(ox, yFront, zFront);
      spot.target.position.set(ox, 0.05, zFront - 18);
      grp.add(spot);
      grp.add(spot.target);
      this.headlightSpots.push(spot);

      const cone = new THREE.Mesh(beamGeo, beamMat);
      cone.position.set(ox, 0.14, zFront - beamLen * 0.5 + 0.4);
      grp.add(cone);
    }

    this.car.bodyGroup.add(grp);
    this.headlightGroup = grp;
    this.syncHeadlightIntensity();
  }

  private syncHeadlightIntensity(): void {
    const wCfg = WEATHER_CONFIGS[this.weather];
    const intensity = wCfg.headlightIntensity;
    for (const spot of this.headlightSpots) {
      spot.intensity = intensity;
      spot.visible = intensity > 0.05;
    }
    if (this.headlightBeamMat) {
      this.headlightBeamMat.opacity =
        intensity <= 0.1 ? 0 : Math.min(0.62, intensity / 13.5);
    }
  }

  private rebuildActiveCharacter(characterId: string): void {
    if (!this.scene || !this.shadowTex) return;
    const wasVisible = this.character ? this.character.root.visible : false;
    if (this.character) {
      this.scene.remove(this.character.root);
      this.character.dispose();
    }
    const charSpec = getCharacterSpec(characterId);
    this.currentCharacterId = charSpec.id;
    this.character = buildCharacter3D(charSpec, this.shadowTex);
    this.character.root.position.copy(this.charPos);
    this.character.root.rotation.y = this.charYaw;
    this.character.root.visible = wasVisible;
    this.scene.add(this.character.root);
    this.attachActiveWeaponToCharacter();
    this.syncMountedRider();
  }

  private detachMountedRider(): void {
    if (this.riderRig) {
      if (this.riderRig.root.parent) {
        this.riderRig.root.parent.remove(this.riderRig.root);
      }
      this.riderRig.dispose();
      this.riderRig = null;
    }
  }

  private syncMountedRider(): void {
    this.detachMountedRider();
    if (!this.car) return;
    const spec = getVehicleSpec(this.save.selectedVehicleId);
    const isMoto = spec.category === 'moto';
    const isBike = spec.category === 'bicycle';
    if (!isMoto && !isBike) return;

    const charSpec = getCharacterSpec(this.save.selectedCharacterId);
    const rider = buildCharacter3D(charSpec, null);
    rider.gunGroup.visible = false;

    if (isMoto) {
      // Crouched racing superbike posture
      rider.root.position.set(0, 0.24, 0.44);
      rider.root.scale.setScalar(0.84);
      rider.torsoGroup.rotation.x = -0.68;
      rider.leftArmPivot.rotation.set(0.95, 0, 0.16);
      rider.rightArmPivot.rotation.set(0.95, 0, -0.16);
      rider.leftLegPivot.rotation.set(-0.62, 0, 0.16);
      rider.rightLegPivot.rotation.set(-0.62, 0, -0.16);
    } else {
      // Aero road cyclist posture
      rider.root.position.set(0, 0.34, 0.3);
      rider.root.scale.setScalar(0.86);
      rider.torsoGroup.rotation.x = -0.58;
      rider.leftArmPivot.rotation.set(0.88, 0, 0.12);
      rider.rightArmPivot.rotation.set(0.88, 0, -0.12);
      rider.leftLegPivot.rotation.set(-0.4, 0, 0.08);
      rider.rightLegPivot.rotation.set(0.15, 0, -0.08);
    }

    // Show rider on the bike in menu & driving mode; hide when player exits on foot!
    rider.root.visible = this.playMode === 'driving';
    this.car.bodyGroup.add(rider.root);
    this.riderRig = rider;
  }

  setScreenMode(mode: ScreenMode): void {
    this.screenMode = mode;
    if (mode === 'playing') {
      this.audio.unlock();
      if (this.controlMode === 'gyro') this.gyro.start();
    } else {
      this.audio.setContinuous(0, false, false, false);
      this.keyboard.resetAll();
      this.gyro.stop();
    }
    this.emitHud();
  }

  setControlMode(mode: ControlMode): void {
    this.controlMode = mode;
    if (mode === 'gyro' && this.screenMode === 'playing') {
      this.gyro.start();
    } else {
      this.gyro.stop();
    }
  }

  applyTerrain(terrain: TerrainType, announce = true): void {
    this.terrain = terrain;
    const cfg = TERRAINS[terrain];

    if (this.biome) {
      this.scene.remove(this.biome.group);
      this.biome.dispose();
    }
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.biome = buildWorldBiome(terrain, maxAniso);
    this.scene.add(this.biome.group);

    if (this.skyTex) {
      this.skyTex.dispose();
      this.skyTex = null;
    }
    // Re-apply active weather so new biome receives wet asphalt / night streetlamps immediately
    this.applyWeather(this.weather, false);

    if (announce) {
      this.pushToast(`تم تغيير الأرضية: ${cfg.name}`, 'info');
    }
    this.emitHud();
  }

  applyWeather(weather: WeatherType, announce = true): void {
    this.weather = weather;
    const wCfg = WEATHER_CONFIGS[weather];
    if (this.weatherSystem) {
      this.weatherSystem.applyWeather(
        weather,
        this.terrain,
        {
          sunLight: this.sunLight,
          hemiLight: this.hemiLight,
          rimLight: this.rimLight,
        },
        this.renderer,
        this.scene,
        this.biome,
      );
    } else {
      if (this.skyTex) this.skyTex.dispose();
      this.skyTex = createSkyTexture(wCfg.skyTop, wCfg.skyHorizon);
      this.scene.background = this.skyTex;
      this.scene.fog = new THREE.FogExp2(wCfg.fogColor, wCfg.fogDensity);
    }
    this.syncHeadlightIntensity();
    if (this.car) {
      this.car.brakeLightMaterial.emissiveIntensity = wCfg.brakeBaseEmissive;
    }
    if (announce) {
      this.pushToast(`تم تغيير الطقس: ${wCfg.name}`, 'info');
    }
    this.emitHud();
  }

  private clearMissionEntities(): void {
    for (const g of this.gates) {
      this.missionEntitiesGroup.remove(g.group);
      g.dispose();
    }
    this.gates = [];
    for (const e of this.gangEnemies) {
      this.missionEntitiesGroup.remove(e.group);
      e.dispose();
    }
    this.gangEnemies = [];
    for (const ped of this.pedestrians) {
      this.missionEntitiesGroup.remove(ped.group);
      ped.dispose();
    }
    this.pedestrians = [];
    for (const ev of this.enemyVehicles) {
      this.missionEntitiesGroup.remove(ev.group);
      ev.dispose();
    }
    this.enemyVehicles = [];
    if (this.escapeBeacon) {
      this.missionEntitiesGroup.remove(this.escapeBeacon);
      this.escapeBeacon.geometry.dispose();
      (this.escapeBeacon.material as THREE.Material).dispose();
      this.escapeBeacon = null;
    }
    // Clear leftover enemy/player projectiles
    for (const p of this.projectiles) {
      this.scene.remove(p.mesh);
      p.mat.dispose();
      p.geo.dispose();
    }
    this.projectiles = [];
    for (const ex of this.explosions) {
      this.scene.remove(ex.mesh);
      ex.mat.dispose();
    }
    this.explosions = [];
  }

  private spawnMissionEntities(mission: MissionDefinition): void {
    this.clearMissionEntities();
    this.nextGateIdx = 0;
    this.gangAllCleared = false;
    this.missionPhaseHint = undefined;
    this.missionFailReason = undefined;

    if (mission.type === 'gates') {
      const count = mission.targetValue;
      for (let i = 0; i < count; i++) {
        const z = -65 - i * 95;
        const x = i % 2 === 0 ? (i === 0 ? 0 : -4.5) : 4.5;
        const gate = buildGateMesh(i, x, z);
        this.missionEntitiesGroup.add(gate.group);
        this.gates.push(gate);
      }
      this.missionPhaseHint = 'اقطع البوابات الزرقاء المتتالية';
    } else if (mission.type === 'drift_speed') {
      this.missionPhaseHint = 'انجرف أو قد بسرعة فوق 140 كم/س';
    } else if (mission.type === 'gang_eliminate') {
      // Spawn 5 armed gang enemies with RED overhead markers
      const positions: [number, number][] = [
        [-4.5, -18],
        [4.8, -26],
        [-1.8, -36],
        [6.0, -45],
        [-5.2, -52],
      ];
      positions.slice(0, mission.targetValue).forEach(([ex, ez], idx) => {
        const enemy = buildGangEnemyMesh(idx + 1, ex, ez);
        this.missionEntitiesGroup.add(enemy.group);
        this.gangEnemies.push(enemy);
      });
      // Spawn neutral civilians on outer sidewalks (no red badge)
      const pedColors = ['#38bdf8', '#a855f7', '#eab308', '#14b8a6', '#f472b6'];
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? -12.5 : 12.5;
        const pz = -10 - i * 11;
        const ped = buildPedestrianMesh(side, pz, pedColors[i % pedColors.length], i % 2 === 0 ? -1 : 1);
        this.missionEntitiesGroup.add(ped.group);
        this.pedestrians.push(ped);
      }
      this.missionPhaseHint = 'صفِّ العصابة ذات الشارات الحمراء';
    } else if (mission.type === 'destroy_vehicles') {
      // Spawn 3 armored enemy vehicles patrolling ahead on the road
      const configs: [number, number, number, number][] = [
        [-5.0, -42, -95, -28],
        [5.2, -78, -145, -55],
        [0.0, -118, -185, -88],
      ];
      configs.slice(0, mission.targetValue).forEach(([vx, vz, zMin, zMax], idx) => {
        const ev = buildEnemyVehicleMesh(idx + 1, vx, vz, zMin, zMax);
        this.missionEntitiesGroup.add(ev.group);
        this.enemyVehicles.push(ev);
      });
      this.missionPhaseHint = 'دمّر المركبات المعادية بالأسلحة الثقيلة';
    }
  }

  startFreeRoam(): void {
    this.activeMission = null;
    this.missionCompleted = false;
    this.missionFailed = false;
    this.missionFailReason = undefined;
    this.missionPhaseHint = undefined;
    this.sniperZoom = false;
    this.clearMissionEntities();
    this.resetHealthForVehicle(this.currentVehicleId);
    this.resetVehicleToTrack();
    this.playMode = 'driving';
    this.character.root.visible = false;
    if (this.riderRig) this.riderRig.root.visible = true;
    this.setScreenMode('playing');
    this.audio.unlock();
  }

  startMission(missionId: string): void {
    const mission = getMissionById(missionId);
    if (!mission) {
      this.startFreeRoam();
      return;
    }
    this.activeMission = mission;
    this.nextMissionIdToOffer = getNextMissionId(mission.id);
    this.missionProgress = 0;
    this.missionTimeRemaining = mission.timeLimitSec;
    this.missionCompleted = false;
    this.missionFailed = false;
    this.missionFailReason = undefined;
    this.distanceAccumMeters = 0;
    this.currentDriftRun = 0;
    this.driftPoints = 0;
    this.speedScoreAccum = 0;
    this.sniperZoom = false;

    if (mission.recommendedWeapon) {
      this.setWeapon(mission.recommendedWeapon, false);
      this.callbacks.onWeaponChange?.(mission.recommendedWeapon);
    }

    this.resetHealthForVehicle(this.currentVehicleId);

    if (this.terrain !== mission.terrain) {
      this.applyTerrain(mission.terrain, false);
    }
    this.resetVehicleToTrack();
    this.spawnMissionEntities(mission);

    if (mission.mode === 'on_foot') {
      this.playMode = 'on_foot';
      if (this.riderRig) this.riderRig.root.visible = false;
      this.charPos.set(this.carPos.x - 2.6, 0, this.carPos.z - 2);
      this.charYaw = 0;
      this.charCamYaw = 0;
      this.charCamPitch = 0.2;
      this.character.root.visible = true;
      this.character.root.position.copy(this.charPos);
      this.pushToast(`مهمة: ${mission.title}`, 'info');
    } else {
      this.playMode = 'driving';
      this.character.root.visible = false;
      if (this.riderRig) this.riderRig.root.visible = true;
      this.pushToast(`مهمة: ${mission.title}`, 'info');
    }

    // Re-activate targets
    if (this.biome) {
      for (const t of this.biome.targets) {
        t.active = true;
        t.respawnTimer = 0;
        t.group.visible = true;
      }
    }

    this.setScreenMode('playing');
    this.audio.unlock();
  }

  nextMission(): void {
    if (this.activeMission) {
      const nxt = getNextMissionId(this.activeMission.id) ?? this.nextMissionIdToOffer;
      if (nxt) {
        this.startMission(nxt);
        return;
      }
    }
    this.startFreeRoam();
  }

  restartActiveMission(): void {
    if (this.activeMission) {
      this.startMission(this.activeMission.id);
    } else {
      this.startFreeRoam();
    }
  }

  resetVehicleToTrack(): void {
    this.carPos.set(0, 0, 8);
    this.carVel.set(0, 0, 0);
    this.carYaw = 0;
    this.steerAngle = 0;
    this.speedKmh = 0;
    this.nitro = 100;
    this.car.root.position.copy(this.carPos);
    this.car.root.rotation.set(0, 0, 0);
  }

  toggleVehicleMode(): void {
    this.audio.unlock();
    if (this.playMode === 'driving') {
      // Exit vehicle beside left door
      this.playMode = 'on_foot';
      if (this.riderRig) this.riderRig.root.visible = false;
      _right.set(Math.cos(this.carYaw), 0, -Math.sin(this.carYaw));
      this.charPos.copy(this.carPos).addScaledVector(_right, -2.6);
      this.charPos.y = 0;
      this.charYaw = this.carYaw;
      this.charCamYaw = this.carYaw;
      this.charCamPitch = 0.22;
      this.character.root.position.copy(this.charPos);
      this.character.root.rotation.y = this.charYaw;
      this.character.root.visible = true;
      this.carVel.multiplyScalar(0.2);
      this.pushToast('تم النزول من المركبة للتجول الحر', 'info');
    } else {
      // Re-enter vehicle
      this.sniperZoom = false;
      this.playMode = 'driving';
      this.character.root.visible = false;
      if (this.riderRig) this.riderRig.root.visible = true;
      if (
        this.activeMission &&
        this.activeMission.type === 'gang_eliminate' &&
        this.gangAllCleared &&
        !this.missionCompleted &&
        !this.missionFailed
      ) {
        this.completeActiveMission();
      } else {
        this.pushToast('تم ركوب المركبة · استعد للانطلاق', 'info');
      }
    }
    this.emitHud();
  }

  triggerFire(): void {
    if (this.screenMode !== 'playing') return;
    if (this.missionCompleted || this.missionFailed) return;
    if (this.shootCooldown > 0) return;
    this.audio.unlock();
    this.fireActiveWeapon();
  }

  pushToast(text: string, tone: 'info' | 'success' | 'warning' = 'info'): void {
    this.toast = { id: this.toastSeq++, text, tone };
    this.toastTimer = 2.8;
    this.emitHud();
  }

  private fireActiveWeapon(): void {
    const spec = getWeaponSpec(this.currentWeaponId);
    this.shootCooldown = spec.fireRateSec;
    this.muzzleTimer = Math.min(0.11, Math.max(0.055, spec.fireRateSec * 0.7));
    this.recoilKick = Math.min(0.45, spec.recoil);
    this.audio.playWeaponShot(spec.id);
    this.shakeIntensity = Math.max(this.shakeIntensity, spec.recoil * 0.45);

    const drivingFire = this.playMode === 'driving';
    const yaw = drivingFire ? this.carYaw : this.charCamYaw;
    const pitch = drivingFire ? -0.02 : this.charCamPitch;
    const baseFwdX = -Math.sin(yaw);
    const baseFwdZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const originX = (drivingFire ? this.carPos.x : this.charPos.x) + baseFwdX * (drivingFire ? 2.4 : 0.9);
    const originY = drivingFire ? 1.4 : 1.38;
    const originZ = (drivingFire ? this.carPos.z : this.charPos.z) + baseFwdZ * (drivingFire ? 2.4 : 0.9);

    for (let i = 0; i < spec.pellets; i++) {
      const spreadX = (Math.random() - 0.5) * spec.spreadRad * (spec.pellets === 2 ? 0.5 : 2);
      const spreadY = (Math.random() - 0.5) * spec.spreadRad * (spec.pellets > 2 ? 1.3 : 0.5);
      const lateralOffset = spec.pellets === 2 ? (i === 0 ? -0.35 : 0.35) : 0;

      const geo = new THREE.SphereGeometry(spec.projectileRadius, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.projectileColor) });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(originX + rightX * lateralOffset, originY, originZ + rightZ * lateralOffset);
      this.scene.add(mesh);

      const shotYaw = yaw + spreadX;
      const fx = -Math.sin(shotYaw);
      const fz = -Math.cos(shotYaw);
      const vy =
        spec.gravityArc > 0
          ? 7.8 - Math.sin(pitch) * 10
          : -Math.sin(pitch) * 16 + spreadY * spec.projectileSpeed;

      const vel = new THREE.Vector3(fx * spec.projectileSpeed, vy, fz * spec.projectileSpeed);
      this.projectiles.push({
        mesh,
        vel,
        life: spec.projectileLife,
        damage: spec.damage,
        vehicleDamageMult: spec.vehicleDamageMult,
        blastRadius: spec.blastRadius,
        gravityArc: spec.gravityArc,
        fromEnemy: false,
        mat,
        geo,
      });
    }

    if (!drivingFire) {
      this.charYaw = this.charCamYaw;
    }
  }

  private spawnExplosion(x: number, y: number, z: number, radius: number): void {
    this.audio.playExplosion(Math.min(1.2, radius / 5.5));
    this.shakeIntensity = Math.max(this.shakeIntensity, Math.min(0.6, radius * 0.08));
    this.spawnBurst(x, Math.max(0.4, y), z, 18, true);

    const mat = new THREE.MeshBasicMaterial({
      color: 0xff7a18,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.explosionGeo, mat);
    mesh.position.set(x, Math.max(0.4, y), z);
    mesh.scale.setScalar(0.5);
    this.scene.add(mesh);
    this.explosions.push({ mesh, mat, life: 0.42, maxLife: 0.42, maxScale: Math.max(1.8, radius * 0.85) });
  }

  private applySplashDamage(x: number, y: number, z: number, radius: number, damage: number, vehicleMult: number): void {
    const r2 = radius * radius;
    for (const enemy of this.gangEnemies) {
      if (!enemy.alive) continue;
      const dx = enemy.pos.x - x;
      const dy = enemy.pos.y + 1.0 - y;
      const dz = enemy.pos.z - z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 <= r2) {
        const falloff = 1 - Math.sqrt(d2) / (radius * 1.35);
        this.damageGangEnemy(enemy, damage * Math.max(0.35, falloff));
      }
    }
    for (const ev of this.enemyVehicles) {
      if (!ev.alive) continue;
      const dx = ev.pos.x - x;
      const dz = ev.pos.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 <= (radius + 2.2) ** 2) {
        const falloff = 1 - Math.sqrt(d2) / ((radius + 2.2) * 1.35);
        this.damageEnemyVehicle(ev, damage * vehicleMult * Math.max(0.4, falloff));
      }
    }
  }

  private damageGangEnemy(enemy: GangEnemyEntity, amount: number): void {
    if (!enemy.alive) return;
    enemy.hp = Math.max(0, enemy.hp - amount);
    enemy.hitFlash = 0.14;
    const ratio = Math.max(0.001, enemy.hp / enemy.maxHp);
    enemy.hpBarFill.scale.x = ratio;
    enemy.hpBarFill.position.x = -(1 - ratio) * 0.42;

    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.group.visible = false;
      this.spawnBurst(enemy.pos.x, 1.0, enemy.pos.z, 12, true);
      this.audio.playReward();
      this.callbacks.onCashEarned(220, 0, Math.round(this.maxSessionSpeed), Math.round(this.maxSessionDrift));
      this.pushToast('تمت تصفية عدو! +220$', 'success');

      if (this.activeMission && this.activeMission.type === 'gang_eliminate') {
        const eliminated = this.gangEnemies.filter((e) => !e.alive).length;
        this.missionProgress = eliminated;
        if (eliminated >= this.activeMission.targetValue && !this.gangAllCleared) {
          this.gangAllCleared = true;
          this.missionPhaseHint = 'عد إلى سيارتك للهروب!';
          this.pushToast('تمت تصفية العصابة! عُد إلى سيارتك للهروب', 'success');
          // Create green escape beacon floating above player's vehicle
          const beacon = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.65, 0),
            new THREE.MeshBasicMaterial({ color: 0x22c55e }),
          );
          beacon.position.set(this.carPos.x, 3.8, this.carPos.z);
          this.missionEntitiesGroup.add(beacon);
          this.escapeBeacon = beacon;
        }
      }
    }
  }

  private damageEnemyVehicle(ev: EnemyVehicleEntity, amount: number): void {
    if (!ev.alive) return;
    ev.hp = Math.max(0, ev.hp - amount);
    ev.hitFlash = 0.12;
    const ratio = Math.max(0.001, ev.hp / ev.maxHp);
    ev.hpBarFill.scale.x = ratio;
    ev.hpBarFill.position.x = -(1 - ratio) * 1.05;

    if (ev.hp <= 0) {
      ev.alive = false;
      ev.group.visible = false;
      this.spawnExplosion(ev.pos.x, 1.2, ev.pos.z, 6.2);
      this.audio.playReward();
      this.callbacks.onCashEarned(450, 0, Math.round(this.maxSessionSpeed), Math.round(this.maxSessionDrift));
      this.pushToast('تم تدمير مركبة معادية! +450$', 'success');

      if (this.activeMission && this.activeMission.type === 'destroy_vehicles') {
        this.missionProgress = this.enemyVehicles.filter((v) => !v.alive).length;
        if (this.missionProgress >= this.activeMission.targetValue) {
          this.completeActiveMission();
        }
      }
    }
  }

  private damagePlayer(amount: number): void {
    if (this.missionCompleted || this.missionFailed) return;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.22);
    this.audio.playImpact(0.7);
    if (this.playMode === 'driving') {
      this.vehicleHealth = Math.max(0, this.vehicleHealth - amount);
      if (this.vehicleHealth <= 0) {
        if (this.activeMission) {
          this.failActiveMission('تم تدمير مركبتك!');
        } else {
          this.vehicleHealth = this.vehicleMaxHealth;
          this.resetVehicleToTrack();
          this.pushToast('تم إصلاح المركبة وإعادتها للطريق', 'warning');
        }
      }
    } else {
      this.playerHealth = Math.max(0, this.playerHealth - amount);
      if (this.playerHealth <= 0) {
        if (this.activeMission) {
          this.failActiveMission('نفدت صحتك في المواجهة!');
        } else {
          this.playerHealth = this.playerMaxHealth;
          this.pushToast('تم إسعافك واستعادة الصحة', 'warning');
        }
      }
    }
  }

  private completeActiveMission(): void {
    const m = this.activeMission;
    if (!m || this.missionCompleted || this.missionFailed) return;
    this.missionCompleted = true;
    this.missionPhaseHint = 'تمت المهمة بنجاح!';
    this.audio.playReward();
    this.pushToast(`اكتملت المهمة! مكافأة +${m.rewardCash}$`, 'success');
    this.callbacks.onMissionComplete(m.id, m.rewardCash);
  }

  private failActiveMission(reason: string): void {
    if (!this.activeMission || this.missionCompleted || this.missionFailed) return;
    this.missionFailed = true;
    this.missionFailReason = reason;
    this.missionPhaseHint = reason;
    this.pushToast(reason, 'warning');
  }

  private spawnBurst(x: number, y: number, z: number, count: number, isSpark: boolean): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 72) {
        const old = this.particles.shift();
        if (old) this.scene.remove(old.mesh);
      }
      const mesh = new THREE.Mesh(this.partGeo, isSpark ? this.sparkMat : this.dustMat);
      mesh.position.set(x, y, z);
      const scale = isSpark ? 0.55 + Math.random() * 0.5 : 0.7 + Math.random() * 0.9;
      mesh.scale.setScalar(scale);
      this.scene.add(mesh);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * (isSpark ? 14 : 6),
        1.5 + Math.random() * (isSpark ? 9 : 3.5),
        (Math.random() - 0.5) * (isSpark ? 14 : 6),
      );
      this.particles.push({ mesh, vel, life: isSpark ? 0.45 : 0.55, maxLife: isSpark ? 0.45 : 0.55 });
    }
  }

  private tick(nowMs: number): void {
    if (this.disposed) return;

    const rawDt = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toast = null;
    }

    const elapsedSec = nowMs * 0.001;
    if (this.screenMode === 'menu') {
      this.updateMenuCamera(dt);
    } else if (this.screenMode === 'playing') {
      this.updateTargets(dt, elapsedSec);
      if (this.playMode === 'driving') {
        this.updateDriving(dt, elapsedSec);
      } else {
        this.updateOnFoot(dt);
      }
      this.updateMissionEntities(dt, elapsedSec);
      this.updateProjectiles(dt);
      this.updateExplosions(dt);
      this.updateParticles(dt);
      this.updateMission(dt);
      this.updateShadowAnchor();
    }

    if (this.weatherSystem) {
      const focusPos = this.playMode === 'driving' ? this.carPos : this.charPos;
      this.weatherSystem.update(dt, elapsedSec, this.camera.position, this.sunLight, focusPos);
    }

    // Flush session stats periodically to React/localStorage
    if (this.screenMode === 'playing') {
      this.statsFlushAccum += dt;
      if (this.statsFlushAccum >= 2.5) {
        this.statsFlushAccum = 0;
        const km = this.pendingDistMeters / 1000;
        this.pendingDistMeters = 0;
        if (km > 0.002 || this.maxSessionSpeed > this.save.bestSpeedKmh || this.maxSessionDrift > this.save.bestDriftScore) {
          this.callbacks.onCashEarned(0, km, Math.round(this.maxSessionSpeed), Math.round(this.maxSessionDrift));
        }
      }
    }

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.06) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(() => {
        if (!this.disposed) this.tick(performance.now());
      });
    } else {
      this.frameId = requestAnimationFrame((t) => this.tick(t));
    }
  }

  private afterDraw(cb: () => void): void {
    try {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } catch {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private updateMenuCamera(dt: number): void {
    const spec = getVehicleSpec(this.save.selectedVehicleId);
    const isTwoWheeler = spec.category === 'moto' || spec.category === 'bicycle';
    const isSuv = spec.category === 'suv';
    this.menuOrbitAngle += dt * 0.26;
    const radius = isTwoWheeler ? 4.4 : isSuv ? 9.1 : 8.2;
    const tx = this.carPos.x + Math.sin(this.menuOrbitAngle) * radius;
    const tz = this.carPos.z + Math.cos(this.menuOrbitAngle) * radius;
    const baseHeight = isTwoWheeler ? 1.55 : isSuv ? 2.95 : 2.55;
    const ty = baseHeight + Math.sin(this.menuOrbitAngle * 1.6) * 0.22;

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, tx, 4, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, ty, 4, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, tz, 4, dt);
    _vecA.set(this.carPos.x, isTwoWheeler ? 0.72 : isSuv ? 1.15 : 0.86, this.carPos.z - 0.15);
    this.camera.lookAt(_vecA);

    if (Math.abs(this.camera.fov - 52) > 0.2) {
      this.currentFov = THREE.MathUtils.damp(this.currentFov, 52, 4, dt);
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateDriving(dt: number, elapsedSec: number): void {
    const spec = getVehicleSpec(this.save.selectedVehicleId);
    const up = getVehicleUpgrades(this.save, spec.id);
    const tCfg = TERRAINS[this.terrain];

    const wheelTerrainGrip =
      up.wheelStyle === 'offroad'
        ? this.terrain === 'desert' || this.terrain === 'snow'
          ? 0.22
          : -0.02
        : up.wheelStyle === 'slick'
        ? this.terrain === 'city' || this.terrain === 'coast'
          ? 0.14
          : -0.06
        : up.wheelStyle === 'mesh'
        ? 0.08
        : 0;
    const aeroStyleDownforce =
      up.aeroStyle === 'pro' ? 0.18 : up.aeroStyle === 'gt' ? 0.12 : up.aeroStyle === 'lip' ? 0.06 : 0;
    const rideHeightStability = up.rideHeight === 'low' ? 0.08 : up.rideHeight === 'high' ? -0.03 : 0;
    const highSpeedDownforce = Math.min(1, this.speedKmh / 180) * (up.aero * 0.045 + aeroStyleDownforce);

    const maxSpeedMs = (spec.maxSpeedKmh * (1 + up.transmission * 0.065 + up.engine * 0.025)) / 3.6;
    const accelForce = 28 * spec.acceleration * (1 + up.engine * 0.085 + up.transmission * 0.025);
    const brakeForce = 44 * spec.brakePower * (1 + up.brakes * 0.1);
    const offroadBoost =
      this.terrain === 'desert' || this.terrain === 'snow'
        ? spec.offroadBonus + (up.rideHeight === 'high' ? 0.08 : 0)
        : 0;
    const wCfg = WEATHER_CONFIGS[this.weather];
    const gripFactor =
      (tCfg.friction + offroadBoost + wheelTerrainGrip + rideHeightStability + highSpeedDownforce) *
      (1 + up.handling * 0.06) *
      wCfg.gripMultiplier;
    const nitroStrength = (spec.hasExhaustFlames ? 1.48 : 1.18) * spec.nitroPower * (1 + up.nitro * 0.09);
    const nitroDrain = 24 / (1 + up.nitro * 0.11);
    const isTwoWheeler = spec.category === 'moto' || spec.category === 'bicycle';

    // Combine touch / wheel / gyro + always-active keyboard
    const kb = this.keyboard.state;
    const dIn = this.input.driving;

    const throttleOn =
      dIn.throttle ||
      kb.up ||
      (this.controlMode === 'gyro' && this.save.gyroAutoAccel && !dIn.brake && !kb.down);
    const brakeOn = dIn.brake || kb.brake || kb.down;
    const wantsNitro = (dIn.nitro || kb.nitro) && this.nitro > 4;

    let steerTarget = 0;
    if (kb.left || dIn.steerLeft) steerTarget -= 1;
    if (kb.right || dIn.steerRight) steerTarget += 1;

    if (steerTarget === 0) {
      if (this.controlMode === 'wheel' && dIn.analogSteer !== null) {
        steerTarget = dIn.analogSteer;
      } else if (this.controlMode === 'gyro') {
        steerTarget = this.gyro.getSteer();
      }
    }

    const meshSteerBonus = up.wheelStyle === 'mesh' ? 1.1 : 1.0;
    const steerRate = (isTwoWheeler ? 8.2 : 6.8) * spec.handling * meshSteerBonus;
    this.steerAngle = THREE.MathUtils.damp(this.steerAngle, steerTarget, steerRate, dt);

    // Local forward & right basis (yaw = 0 faces -Z)
    _forward.set(-Math.sin(this.carYaw), 0, -Math.cos(this.carYaw));
    _right.set(Math.cos(this.carYaw), 0, -Math.sin(this.carYaw));

    let forwardSpeed = this.carVel.dot(_forward);
    let lateralSpeed = this.carVel.dot(_right);

    const nitroActive = wantsNitro && throttleOn;
    if (nitroActive) {
      this.nitro = Math.max(0, this.nitro - nitroDrain * dt);
      forwardSpeed += accelForce * nitroStrength * 0.85 * dt;
      if (spec.hasExhaustFlames) {
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.11);
      }
    } else {
      const baseRecharge = brakeOn && Math.abs(lateralSpeed) > 3 ? 16 : 6.5;
      const recharge = baseRecharge * (1 + up.nitro * 0.12);
      this.nitro = Math.min(100, this.nitro + recharge * dt);
    }

    if (throttleOn) {
      forwardSpeed += accelForce * dt;
    }

    if (brakeOn) {
      if (forwardSpeed > 2.2) {
        forwardSpeed = Math.max(0, forwardSpeed - brakeForce * 0.72 * dt);
      } else {
        forwardSpeed -= accelForce * 0.55 * dt;
      }
    }

    // Clamp speeds
    const topCap = maxSpeedMs * (nitroActive ? (spec.hasExhaustFlames ? 1.24 : 1.18) : 1.0);
    forwardSpeed = Math.max(-18, Math.min(topCap, forwardSpeed));

    // Steering response scales with velocity
    const speedNorm = Math.min(1, Math.abs(forwardSpeed) / 14);
    const reverseSign = forwardSpeed >= -0.4 ? 1 : -1;
    const turnPower = (isTwoWheeler ? 2.25 : 1.95) * spec.handling * (brakeOn ? 1.28 : 1.0);
    this.carYaw -= this.steerAngle * turnPower * speedNorm * reverseSign * dt;

    // Lateral friction (lower on snow/desert or while braking -> satisfying drift!)
    const effectiveGrip = brakeOn ? gripFactor * 2.2 : gripFactor * 6.5;
    lateralSpeed *= Math.exp(-effectiveGrip * dt);

    // Longitudinal rolling drag
    forwardSpeed *= Math.pow(tCfg.drag, dt * 60);

    // Reconstruct world velocity
    _forward.set(-Math.sin(this.carYaw), 0, -Math.cos(this.carYaw));
    _right.set(Math.cos(this.carYaw), 0, -Math.sin(this.carYaw));
    this.carVel.copy(_forward).multiplyScalar(forwardSpeed).addScaledVector(_right, lateralSpeed);

    // Integrate position
    const prevZ = this.carPos.z;
    const prevX = this.carPos.x;
    this.carPos.addScaledVector(this.carVel, dt);

    // Endless road wrap seamlessly so players never hit a void wall
    if (this.carPos.z < -1520) {
      this.carPos.z = 80;
    } else if (this.carPos.z > 105) {
      this.carPos.z = 105;
      if (this.carVel.z > 0) this.carVel.z *= -0.25;
    }

    // Natural side boundary keep-in-world (wide shoulder outside curbs)
    const impactFactor = 1 / Math.max(0.5, spec.durability);
    const maxLateralX = this.terrain === 'coast' ? 19 : 34;
    if (Math.abs(this.carPos.x) > maxLateralX) {
      this.carPos.x = Math.sign(this.carPos.x) * maxLateralX;
      this.carVel.x *= -0.42;
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.14 * impactFactor);
      this.audio.playImpact(0.45);
    }

    // Obstacle box collisions (Range Rover SUV pushes through with less slowdown & shake!)
    const halfWidth = isTwoWheeler ? 0.55 : 1.1;
    const halfLength = isTwoWheeler ? 1.25 : 2.2;
    if (this.biome) {
      for (const box of this.biome.obstacles) {
        if (
          this.carPos.x + halfWidth > box.minX &&
          this.carPos.x - halfWidth < box.maxX &&
          this.carPos.z + halfLength > box.minZ &&
          this.carPos.z - halfLength < box.maxZ
        ) {
          this.carPos.x = prevX;
          this.carPos.z = prevZ;
          this.carVel.multiplyScalar(spec.durability > 1.3 ? 0.25 : -0.35);
          this.shakeIntensity = Math.max(this.shakeIntensity, 0.25 * impactFactor);
          this.audio.playImpact(0.85 * Math.min(1, impactFactor));
          this.spawnBurst(this.carPos.x, 0.7, this.carPos.z, 8, true);
          this.damagePlayer(10 * impactFactor);
        }
      }

      // Driving through floating targets also shatters them for bonus cash!
      for (const t of this.biome.targets) {
        if (!t.active) continue;
        const dx = this.carPos.x - t.x;
        const dz = this.carPos.z - t.z;
        if (dx * dx + dz * dz < 4.4) {
          this.collectTarget(t.id);
        }
      }
    }

    const frameDist = Math.hypot(this.carPos.x - prevX, this.carPos.z - prevZ);
    if (frameDist < 25) {
      this.distanceAccumMeters += frameDist;
      this.pendingDistMeters += frameDist;
    }

    const rawSpeed = Math.hypot(this.carVel.x, this.carVel.z);
    this.speedKmh = rawSpeed * 3.6;
    if (this.speedKmh > this.maxSessionSpeed) this.maxSessionSpeed = this.speedKmh;

    const drifting = Math.abs(lateralSpeed) > 3.6 && this.speedKmh > 38;
    if (drifting) {
      const gained = Math.abs(lateralSpeed) * dt * 10;
      this.currentDriftRun += gained;
      this.driftPoints += gained;
      this.driftBankTimer = 1.6;
      if (Math.random() < 0.45) {
        this.spawnBurst(this.carPos.x - _forward.x * 1.6, 0.2, this.carPos.z - _forward.z * 1.6, 1, false);
      }
    } else if (this.driftBankTimer > 0) {
      this.driftBankTimer -= dt;
      if (this.driftBankTimer <= 0 && this.currentDriftRun >= 25) {
        const cashBonus = Math.min(800, Math.round(this.currentDriftRun * 0.8));
        if (this.currentDriftRun > this.maxSessionDrift) this.maxSessionDrift = this.currentDriftRun;
        this.callbacks.onCashEarned(cashBonus, 0, Math.round(this.maxSessionSpeed), Math.round(this.maxSessionDrift));
        this.pushToast(`دريفت رائع! +${cashBonus}$`, 'success');
        this.audio.playReward();
        this.currentDriftRun = 0;
      }
    }

    // Update 3D vehicle transform, authentic cornering Lean physics, pedaling crank, and wheel spin
    this.car.root.position.copy(this.carPos);
    this.car.root.rotation.y = this.carYaw;

    // Moto & Bicycle lean INTO turns (+roll left when steering left); Cars roll subtly outward
    let leanTarget = 0;
    if (isTwoWheeler) {
      const leanSpeedRatio = Math.min(1, this.speedKmh / (spec.category === 'bicycle' ? 35 : 110));
      leanTarget = this.steerAngle * spec.leanAngleMax * leanSpeedRatio;
      if (spec.category === 'bicycle' && throttleOn && forwardSpeed > 1) {
        this.pedalPhase += forwardSpeed * dt * 0.9;
        leanTarget += Math.sin(this.pedalPhase) * 0.045;
      }
    } else {
      leanTarget = -this.steerAngle * Math.min(1, this.speedKmh / 145) * spec.leanAngleMax;
    }
    this.car.leanGroup.rotation.z = THREE.MathUtils.damp(this.car.leanGroup.rotation.z, leanTarget, isTwoWheeler ? 7.5 : 10, dt);

    const pitchTarget = nitroActive ? (isTwoWheeler ? -0.065 : -0.042) : brakeOn && forwardSpeed > 4 ? 0.045 : 0;
    this.car.bodyGroup.rotation.x = THREE.MathUtils.damp(this.car.bodyGroup.rotation.x, pitchTarget, 8, dt);

    this.wheelSpin -= forwardSpeed * dt * (spec.category === 'bicycle' ? 2.8 : 2.4);
    for (const w of this.car.wheels) w.rotation.x = this.wheelSpin;
    for (const fp of this.car.frontPivots) fp.rotation.y = -this.steerAngle * (isTwoWheeler ? 0.36 : 0.44);

    // Bicycle crankset & pedals rotation + cyclist leg pedaling animation!
    if (this.car.crankPivot) {
      this.car.crankPivot.rotation.x -= forwardSpeed * dt * 0.95;
    }
    if (this.riderRig && spec.category === 'bicycle') {
      this.riderRig.root.visible = true;
      const pAng = this.car.crankPivot ? this.car.crankPivot.rotation.x : this.pedalPhase;
      this.riderRig.leftLegPivot.rotation.x = -0.35 + Math.sin(pAng) * 0.42;
      this.riderRig.rightLegPivot.rotation.x = -0.35 - Math.sin(pAng) * 0.42;
    } else if (this.riderRig && spec.category === 'moto') {
      this.riderRig.root.visible = true;
      // Subtle rider head tuck during nitro boost
      this.riderRig.torsoGroup.rotation.x = THREE.MathUtils.damp(
        this.riderRig.torsoGroup.rotation.x,
        nitroActive ? -0.84 : -0.68,
        8,
        dt,
      );
    }

    this.car.brakeLightMaterial.emissiveIntensity = brakeOn
      ? 4.4
      : WEATHER_CONFIGS[this.weather].brakeBaseEmissive;

    // Animated NOS exhaust flames (cars, SUV, moto — hidden for bicycle)
    const flicker = 0.85 + Math.sin(elapsedSec * 52) * 0.25;
    const showFlames = nitroActive && spec.hasExhaustFlames;
    if (this.car.flameLeft) {
      this.car.flameLeft.visible = showFlames;
      if (showFlames) this.car.flameLeft.scale.set(1, 1, flicker * 1.15);
    }
    if (this.car.flameRight) {
      this.car.flameRight.visible = showFlames;
      if (showFlames) this.car.flameRight.scale.set(1, 1, flicker * 1.15);
    }
    if (this.car.flameInnerLeft) {
      this.car.flameInnerLeft.visible = showFlames;
      if (showFlames) this.car.flameInnerLeft.scale.set(1, 1, flicker);
    }
    if (this.car.flameInnerRight) {
      this.car.flameInnerRight.visible = showFlames;
      if (showFlames) this.car.flameInnerRight.scale.set(1, 1, flicker);
    }
    if (this.car.nitroGlow) {
      this.car.nitroGlow.intensity = showFlames ? 5.2 * flicker : 0;
    }

    // Dynamic chase camera tuned per vehicle category + FOV Warp & Nitro screen shake
    const baseBack = isTwoWheeler ? 4.4 : spec.category === 'suv' ? 8.3 : 7.4;
    const camBack = nitroActive ? baseBack + 0.8 : baseBack;
    const camHeight = isTwoWheeler ? 2.05 : spec.category === 'suv' ? 3.45 : 3.05;
    _vecA.set(
      this.carPos.x - _forward.x * camBack + _right.x * (-this.steerAngle * 0.72),
      camHeight,
      this.carPos.z - _forward.z * camBack + _right.z * (-this.steerAngle * 0.72),
    );
    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _vecA.x, 8.5, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _vecA.y, 7, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _vecA.z, 8.5, dt);

    // Apply micro shake
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 0.9);
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity * 0.8;
    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);

    _vecB.set(
      this.carPos.x + _forward.x * 7.5,
      isTwoWheeler ? 0.95 : 1.15,
      this.carPos.z + _forward.z * 7.5,
    );
    this.camLook.lerp(_vecB, Math.min(1, dt * 12));
    this.camera.lookAt(this.camLook);

    const speedRatio = Math.min(1, this.speedKmh / (spec.maxSpeedKmh * 1.15));
    const targetFov = 62 + speedRatio * 14 + (nitroActive ? 9 : 0);
    this.currentFov = THREE.MathUtils.damp(this.currentFov, targetFov, 5.5, dt);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    // Allow mounted weapon firing while driving (e.g. Mission 4 destroy enemy vehicles)
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    if ((this.input.onFoot.shoot || kb.shoot) && this.shootCooldown <= 0 && !this.missionCompleted && !this.missionFailed) {
      this.fireActiveWeapon();
    }

    // Audio
    this.audio.setContinuous(
      speedRatio,
      spec.category !== 'bicycle',
      showFlames,
      drifting && spec.category !== 'bicycle',
    );
  }

  private updateOnFoot(dt: number): void {
    this.audio.setContinuous(0, false, false, false);
    const kb = this.keyboard.state;
    const fIn = this.input.onFoot;

    // Right-pad camera look delta
    if (fIn.lookDeltaX !== 0 || fIn.lookDeltaY !== 0) {
      this.charCamYaw -= fIn.lookDeltaX * 0.006;
      this.charCamPitch = THREE.MathUtils.clamp(this.charCamPitch + fIn.lookDeltaY * 0.005, -0.18, 0.72);
      fIn.lookDeltaX = 0;
      fIn.lookDeltaY = 0;
    }

    let moveX = fIn.moveX;
    let moveY = fIn.moveY;
    if (kb.left) moveX -= 1;
    if (kb.right) moveX += 1;
    if (kb.up) moveY += 1;
    if (kb.down) moveY -= 1;

    const len = Math.hypot(moveX, moveY);
    if (len > 1) {
      moveX /= len;
      moveY /= len;
    }

    const sprinting = fIn.sprint || kb.sprint;
    const moveSpeed = sprinting ? 10.6 : 6.0;

    _forward.set(-Math.sin(this.charCamYaw), 0, -Math.cos(this.charCamYaw));
    _right.set(Math.cos(this.charCamYaw), 0, -Math.sin(this.charCamYaw));
    _vecC.copy(_forward).multiplyScalar(moveY).addScaledVector(_right, moveX);

    const moving = _vecC.lengthSq() > 0.01;
    if (moving) {
      this.charPos.addScaledVector(_vecC, moveSpeed * dt);
      const targetYaw = Math.atan2(-_vecC.x, -_vecC.z);
      // Smooth shortest-angle yaw blend
      let diff = targetYaw - this.charYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.charYaw += diff * Math.min(1, dt * 11);
      this.charWalkCycle += dt * (sprinting ? 13 : 8.5);
    } else {
      this.charWalkCycle = 0;
    }

    // Bounds keep player within world
    const maxX = this.terrain === 'coast' ? 19 : 34;
    this.charPos.x = THREE.MathUtils.clamp(this.charPos.x, -maxX, maxX);
    this.charPos.z = THREE.MathUtils.clamp(this.charPos.z, -1520, 105);

    // Shooting (all 8 weapons + spinning minigun barrel + weapon-colored muzzle flash)
    const activeWep = getWeaponSpec(this.currentWeaponId);
    const wantsFire = fIn.shoot || kb.shoot;
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    if (wantsFire && this.shootCooldown <= 0 && !this.missionCompleted && !this.missionFailed) {
      this.fireActiveWeapon();
    }

    if (this.activeWeaponRig) {
      if (this.activeWeaponRig.spinBarrel && (wantsFire || this.muzzleTimer > 0)) {
        this.activeWeaponRig.spinBarrel.rotation.z += dt * 26;
      }
      if (this.muzzleTimer > 0) {
        this.muzzleTimer -= dt;
        this.activeWeaponRig.muzzleFlash.visible = true;
        this.activeWeaponRig.muzzleLight.intensity = 5.2;
      } else {
        this.activeWeaponRig.muzzleFlash.visible = false;
        this.activeWeaponRig.muzzleLight.intensity = 0;
      }
    }
    this.recoilKick = Math.max(0, this.recoilKick - dt * 1.9);

    // Limb swing animations
    const swing = moving ? Math.sin(this.charWalkCycle) * (sprinting ? 0.65 : 0.42) : 0;
    this.character.leftLegPivot.rotation.x = swing;
    this.character.rightLegPivot.rotation.x = -swing;
    this.character.leftArmPivot.rotation.x = -swing * 0.8;
    const aiming = wantsFire || this.muzzleTimer > 0 || this.sniperZoom;
    this.character.rightArmPivot.rotation.x = aiming
      ? Math.PI / 2.15 + this.recoilKick * 0.45
      : swing * 0.65;
    this.character.torsoGroup.position.y = 0.92 + (moving ? Math.abs(Math.cos(this.charWalkCycle * 2)) * 0.04 : 0);

    this.character.root.position.copy(this.charPos);
    this.character.root.rotation.y = this.charYaw;

    // Over-the-shoulder third-person camera (tighter ADS position when Sniper Zoom is active)
    const isZoomed = this.sniperZoom && activeWep.id === 'sniper';
    const dist = isZoomed ? 2.1 : 5.4;
    const shoulder = isZoomed ? 0.55 : 0.9;
    const tx = this.charPos.x - _forward.x * dist + _right.x * shoulder;
    const tz = this.charPos.z - _forward.z * dist + _right.z * shoulder;
    const ty = isZoomed ? 1.72 : 2.0 + Math.sin(this.charCamPitch) * 2.8;

    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, tx, isZoomed ? 16 : 10, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, ty, isZoomed ? 16 : 10, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, tz, isZoomed ? 16 : 10, dt);

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.2);
    this.camera.position.set(
      this.camPos.x + (Math.random() - 0.5) * this.shakeIntensity,
      this.camPos.y + (Math.random() - 0.5) * this.shakeIntensity,
      this.camPos.z,
    );
    _vecB.set(
      this.charPos.x + _forward.x * (isZoomed ? 18 : 4.5) + _right.x * (isZoomed ? 0.1 : 0.4),
      isZoomed ? 1.48 - Math.sin(this.charCamPitch) * 6 : 1.35,
      this.charPos.z + _forward.z * (isZoomed ? 18 : 4.5) + _right.z * (isZoomed ? 0.1 : 0.4),
    );
    this.camera.lookAt(_vecB);

    const targetFov = isZoomed ? activeWep.zoomFov ?? 26 : sprinting && moving ? 68 : 60;
    this.currentFov = THREE.MathUtils.damp(this.currentFov, targetFov, 9, dt);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    this.speedKmh = moving ? moveSpeed * 3.6 : 0;
  }

  private updateMissionEntities(dt: number, elapsedSec: number): void {
    // 1. Gates (Mission 1)
    for (const gate of this.gates) {
      if (gate.passed) continue;
      const isCurrent = gate.index === this.nextGateIdx;
      gate.ringMat.color.setHex(isCurrent ? 0x38bdf8 : 0x64748b);
      gate.ringMat.opacity = isCurrent ? 0.72 + Math.sin(elapsedSec * 7) * 0.2 : 0.28;
      if (isCurrent) {
        const dx = this.carPos.x - gate.x;
        const dz = this.carPos.z - gate.z;
        if (Math.abs(dx) < 6.0 && Math.abs(dz) < 4.5) {
          gate.passed = true;
          gate.group.visible = false;
          this.nextGateIdx += 1;
          this.missionProgress = this.nextGateIdx;
          this.audio.playReward();
          this.spawnBurst(gate.x, 2.2, gate.z, 10, true);
          this.callbacks.onCashEarned(180, 0, Math.round(this.maxSessionSpeed), Math.round(this.maxSessionDrift));
          this.pushToast(`بوابة ${this.nextGateIdx}/${this.gates.length} +180$`, 'success');
          if (this.activeMission && this.activeMission.type === 'gates' && this.nextGateIdx >= this.activeMission.targetValue) {
            this.completeActiveMission();
          }
        }
      }
    }

    // 2. Neutral pedestrians (Mission 3 ambiance)
    for (const ped of this.pedestrians) {
      ped.phase += dt * 7;
      ped.pos.z += ped.dir * ped.speed * dt;
      if (ped.pos.z < -85 || ped.pos.z > 8) {
        ped.dir *= -1;
        ped.group.rotation.y = ped.dir > 0 ? Math.PI : 0;
      }
      ped.group.position.copy(ped.pos);
      const sw = Math.sin(ped.phase) * 0.4;
      ped.leftLeg.rotation.x = sw;
      ped.rightLeg.rotation.x = -sw;
    }

    // 3. Armed Gang Enemies (Mission 3)
    const targetPos = this.playMode === 'driving' ? this.carPos : this.charPos;
    for (const enemy of this.gangEnemies) {
      if (!enemy.alive) continue;
      enemy.markerMesh.rotation.y += dt * 3.5;
      enemy.markerMesh.position.y = 2.55 + Math.sin(elapsedSec * 5 + enemy.id) * 0.14;

      if (enemy.hitFlash > 0) {
        enemy.hitFlash -= dt;
        enemy.torsoMat.emissive.setHex(0xffffff);
        enemy.torsoMat.emissiveIntensity = 0.7;
      } else {
        enemy.torsoMat.emissive.setHex(0x000000);
        enemy.torsoMat.emissiveIntensity = 0;
      }

      // Face player and strafe slightly
      enemy.patrolPhase += dt * 1.4;
      enemy.pos.x = enemy.baseX + Math.sin(enemy.patrolPhase) * 1.6;
      enemy.group.position.copy(enemy.pos);
      const dx = targetPos.x - enemy.pos.x;
      const dz = targetPos.z - enemy.pos.z;
      const dist = Math.hypot(dx, dz);
      enemy.group.rotation.y = Math.atan2(-dx, -dz);

      const legSwing = Math.sin(enemy.patrolPhase * 3) * 0.25;
      enemy.leftLeg.rotation.x = legSwing;
      enemy.rightLeg.rotation.x = -legSwing;

      // Return fire periodically when player is within 48m
      enemy.fireCooldown -= dt;
      if (dist < 48 && enemy.fireCooldown <= 0 && !this.missionCompleted && !this.missionFailed) {
        enemy.fireCooldown = 1.9 + Math.random() * 1.3;
        const geo = new THREE.SphereGeometry(0.14, 6, 6);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(enemy.pos.x, 1.35, enemy.pos.z);
        this.scene.add(mesh);
        const dirX = dx / Math.max(0.1, dist);
        const dirZ = dz / Math.max(0.1, dist);
        const vel = new THREE.Vector3(dirX * 32, 0, dirZ * 32);
        this.projectiles.push({
          mesh,
          vel,
          life: 1.8,
          damage: 9,
          vehicleDamageMult: 0.7,
          blastRadius: 0,
          gravityArc: 0,
          fromEnemy: true,
          mat,
          geo,
        });
      }
    }

    // 4. Escape Beacon after gang elimination
    if (this.escapeBeacon) {
      this.escapeBeacon.position.set(this.carPos.x, 3.8 + Math.sin(elapsedSec * 5) * 0.35, this.carPos.z);
      this.escapeBeacon.rotation.y += dt * 3;
      const dToCar = Math.hypot(this.charPos.x - this.carPos.x, this.charPos.z - this.carPos.z);
      if (this.playMode === 'driving' || dToCar < 3.6) {
        if (this.playMode === 'on_foot') {
          this.toggleVehicleMode();
        } else {
          this.completeActiveMission();
        }
      }
    }

    // 5. Armored Enemy Vehicles (Mission 4)
    for (const ev of this.enemyVehicles) {
      if (!ev.alive) continue;
      ev.pos.z += ev.dir * ev.speed * dt;
      if (ev.pos.z < ev.patrolZMin) {
        ev.dir = 1;
      } else if (ev.pos.z > ev.patrolZMax) {
        ev.dir = -1;
      }
      ev.group.position.copy(ev.pos);
      ev.group.rotation.y = ev.dir > 0 ? Math.PI : 0;
      ev.markerMesh.rotation.y += dt * 3;
      ev.markerMesh.position.y = 3.25 + Math.sin(elapsedSec * 4.5 + ev.id) * 0.22;

      if (ev.hitFlash > 0) {
        ev.hitFlash -= dt;
        ev.bodyMat.emissive.setHex(0xf97316);
        ev.bodyMat.emissiveIntensity = 0.85;
      } else {
        ev.bodyMat.emissive.setHex(0x000000);
        ev.bodyMat.emissiveIntensity = 0;
      }

      // Ramming collision with player vehicle deals mutual damage (Range Rover crushes hard!)
      if (this.playMode === 'driving') {
        const dx = this.carPos.x - ev.pos.x;
        const dz = this.carPos.z - ev.pos.z;
        if (Math.abs(dx) < 2.25 && Math.abs(dz) < 4.5) {
          const spec = getVehicleSpec(this.save.selectedVehicleId);
          const ramDmg = Math.max(25, this.speedKmh * 0.45 * spec.durability);
          this.damageEnemyVehicle(ev, ramDmg);
          this.damagePlayer(10 / Math.max(0.6, spec.durability));
          this.carVel.multiplyScalar(-0.35);
          this.spawnBurst((this.carPos.x + ev.pos.x) * 0.5, 1.0, (this.carPos.z + ev.pos.z) * 0.5, 10, true);
        }
      }

      // Enemy vehicle shoots back if player is near
      const dist = Math.hypot(targetPos.x - ev.pos.x, targetPos.z - ev.pos.z);
      ev.fireCooldown -= dt;
      if (dist < 62 && ev.fireCooldown <= 0 && !this.missionCompleted && !this.missionFailed) {
        ev.fireCooldown = 2.6 + Math.random() * 1.1;
        const geo = new THREE.SphereGeometry(0.19, 6, 6);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(ev.pos.x, 1.65, ev.pos.z);
        this.scene.add(mesh);
        const vel = new THREE.Vector3(
          ((targetPos.x - ev.pos.x) / Math.max(0.1, dist)) * 38,
          0,
          ((targetPos.z - ev.pos.z) / Math.max(0.1, dist)) * 38,
        );
        this.projectiles.push({
          mesh,
          vel,
          life: 2.2,
          damage: 11,
          vehicleDamageMult: 1,
          blastRadius: 0,
          gravityArc: 0,
          fromEnemy: true,
          mat,
          geo,
        });
      }
    }
  }

  private updateTargets(dt: number, elapsedSec: number): void {
    if (!this.biome) return;
    for (const t of this.biome.targets) {
      if (t.active) {
        t.hitMesh.position.y = t.baseY + Math.sin(elapsedSec * 2.6 + t.phase) * 0.25;
        t.hitMesh.rotation.y += dt * 1.8;
      } else {
        t.respawnTimer -= dt;
        if (t.respawnTimer <= 0) {
          t.active = true;
          t.group.visible = true;
        }
      }
    }
  }

  private collectTarget(targetId: number): void {
    if (!this.biome) return;
    const t = this.biome.targets.find((item) => item.id === targetId);
    if (!t || !t.active) return;
    t.active = false;
    t.respawnTimer = 14;
    t.group.visible = false;

    this.spawnBurst(t.x, t.baseY, t.z, 12, true);
    this.audio.playReward();
    this.callbacks.onCashEarned(150, 0, Math.round(this.maxSessionSpeed), Math.round(this.maxSessionDrift));
    this.pushToast('إصابة هدف! +150$', 'success');
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.gravityArc > 0) {
        p.vel.y -= p.gravityArc * dt;
      }
      p.mesh.position.addScaledVector(p.vel, dt);

      let hit = false;
      const px = p.mesh.position.x;
      const py = p.mesh.position.y;
      const pz = p.mesh.position.z;

      if (p.fromEnemy) {
        const targetPos = this.playMode === 'driving' ? this.carPos : this.charPos;
        const hitRadiusSq = this.playMode === 'driving' ? 4.8 : 1.05;
        const dx = px - targetPos.x;
        const dz = pz - targetPos.z;
        if (dx * dx + dz * dz < hitRadiusSq && py > 0.2 && py < 2.6) {
          this.damagePlayer(p.damage);
          hit = true;
        }
      } else {
        // Check floating biome targets
        if (this.biome) {
          for (const t of this.biome.targets) {
            if (!t.active) continue;
            const dx = px - t.x;
            const dy = py - t.baseY;
            const dz = pz - t.z;
            if (dx * dx + dy * dy + dz * dz < 2.2) {
              this.collectTarget(t.id);
              hit = true;
              break;
            }
          }
        }

        // Check armed gang enemies
        if (!hit) {
          for (const enemy of this.gangEnemies) {
            if (!enemy.alive) continue;
            const dx = px - enemy.pos.x;
            const dz = pz - enemy.pos.z;
            if (dx * dx + dz * dz < 1.35 && py >= 0.1 && py <= 2.35) {
              if (p.blastRadius > 0) {
                this.spawnExplosion(px, py, pz, p.blastRadius);
                this.applySplashDamage(px, py, pz, p.blastRadius, p.damage, p.vehicleDamageMult);
              } else {
                this.damageGangEnemy(enemy, p.damage);
                this.spawnBurst(px, py, pz, 5, true);
              }
              hit = true;
              break;
            }
          }
        }

        // Check enemy vehicles
        if (!hit) {
          for (const ev of this.enemyVehicles) {
            if (!ev.alive) continue;
            const dx = px - ev.pos.x;
            const dz = pz - ev.pos.z;
            if (Math.abs(dx) < 1.55 && Math.abs(dz) < 2.7 && py >= 0.1 && py <= 2.4) {
              if (p.blastRadius > 0) {
                this.spawnExplosion(px, py, pz, p.blastRadius);
                this.applySplashDamage(px, py, pz, p.blastRadius, p.damage, p.vehicleDamageMult);
              } else {
                this.damageEnemyVehicle(ev, p.damage * p.vehicleDamageMult);
                this.spawnBurst(px, py, pz, 7, true);
              }
              hit = true;
              break;
            }
          }
        }

        // Ground detonation for RPG / Grenade Launcher
        if (!hit && p.gravityArc > 0 && py <= 0.15) {
          this.spawnExplosion(px, 0.35, pz, p.blastRadius || 4.8);
          if (p.blastRadius > 0) {
            this.applySplashDamage(px, 0.35, pz, p.blastRadius, p.damage, p.vehicleDamageMult);
          }
          hit = true;
        }
      }

      if (hit || p.life <= 0) {
        if (!hit && !p.fromEnemy && p.blastRadius > 2.5 && p.gravityArc > 0) {
          this.spawnExplosion(px, Math.max(0.4, py), pz, p.blastRadius);
          this.applySplashDamage(px, Math.max(0.4, py), pz, p.blastRadius, p.damage, p.vehicleDamageMult);
        }
        this.scene.remove(p.mesh);
        p.mat.dispose();
        p.geo.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateExplosions(dt: number): void {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const ex = this.explosions[i];
      ex.life -= dt;
      const ratio = 1 - Math.max(0, ex.life / ex.maxLife);
      ex.mesh.scale.setScalar(0.5 + ratio * ex.maxScale);
      ex.mat.opacity = Math.max(0, (1 - ratio) * 0.9);
      if (ex.life <= 0) {
        this.scene.remove(ex.mesh);
        ex.mat.dispose();
        this.explosions.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vel.y -= 12 * dt;
      pt.mesh.position.addScaledVector(pt.vel, dt);
      pt.mesh.rotation.x += dt * 4;
      pt.mesh.rotation.y += dt * 3;
      const s = Math.max(0.01, pt.life / pt.maxLife);
      pt.mesh.scale.setScalar(s);
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      }
    }
  }

  private updateMission(dt: number): void {
    const m = this.activeMission;
    if (!m || this.missionCompleted || this.missionFailed) return;

    this.missionTimeRemaining = Math.max(0, this.missionTimeRemaining - dt);

    if (m.type === 'drift_speed') {
      if (this.speedKmh >= 140) {
        this.speedScoreAccum += (this.speedKmh - 120) * dt * 0.35;
      }
      this.missionProgress = Math.min(m.targetValue, this.driftPoints + this.speedScoreAccum);
      if (this.missionProgress >= m.targetValue) {
        this.completeActiveMission();
        return;
      }
    }

    if (this.missionTimeRemaining <= 0) {
      this.failActiveMission('انتهى وقت المهمة!');
    }
  }

  private updateShadowAnchor(): void {
    const focus = this.playMode === 'driving' ? this.carPos : this.charPos;
    this.sunLight.position.set(focus.x + 28, 46, focus.z + 26);
    this.sunLight.target.position.copy(focus);
    this.sunLight.target.updateMatrixWorld();
  }

  private emitHud(): void {
    const spec = getVehicleSpec(this.save.selectedVehicleId);
    const up = getVehicleUpgrades(this.save, spec.id);
    const maxKmh = spec.maxSpeedKmh * (1 + up.transmission * 0.065 + up.engine * 0.025);
    const totalGears = Math.min(8, 6 + Math.floor(up.transmission / 2));
    const gear = this.speedKmh < 3 ? 1 : Math.min(totalGears, Math.floor(this.speedKmh / (maxKmh / totalGears)) + 1);
    const gearSpan = maxKmh / totalGears;
    const rpmRatio = Math.min(1, Math.max(0.12, (this.speedKmh % gearSpan) / gearSpan));

    const distToCar = Math.hypot(this.charPos.x - this.carPos.x, this.charPos.z - this.carPos.z);
    const nitroActive =
      this.playMode === 'driving' &&
      (this.input.driving.nitro || this.keyboard.state.nitro) &&
      this.nitro > 4 &&
      (this.input.driving.throttle ||
        this.keyboard.state.up ||
        (this.controlMode === 'gyro' && this.save.gyroAutoAccel));

    const headingDeg = (((-THREE.MathUtils.radToDeg(this.playMode === 'driving' ? this.carYaw : this.charCamYaw)) % 360) + 360) % 360;

    this.callbacks.onHudUpdate({
      speedKmh: Math.round(this.speedKmh),
      gear,
      rpmRatio,
      nitro: Math.round(this.nitro),
      nitroActive,
      drifting: this.driftBankTimer > 0.9,
      driftPoints: Math.round(this.currentDriftRun),
      playMode: this.playMode,
      nearVehicle: distToCar < 6.5,
      distanceToVehicle: Math.round(distToCar),
      terrain: this.terrain,
      weather: this.weather,
      cash: this.save.cash,
      headingDeg: Math.round(headingDeg),
      steerVisual: this.steerAngle,
      gyroAngleDeg: Math.round(this.gyro.getAngleDeg()),
      playerHealth: Math.round(this.playerHealth),
      playerMaxHealth: this.playerMaxHealth,
      vehicleHealth: Math.round(this.vehicleHealth),
      vehicleMaxHealth: this.vehicleMaxHealth,
      selectedWeaponId: this.currentWeaponId,
      sniperZoom: this.sniperZoom,
      enemiesRemaining: this.gangEnemies.filter((e) => e.alive).length,
      enemyVehiclesRemaining: this.enemyVehicles.filter((v) => v.alive).length,
      mission: this.activeMission
        ? {
            id: this.activeMission.id,
            title: this.activeMission.title,
            objectiveLabel: this.activeMission.unitLabel,
            phaseHint: this.missionPhaseHint,
            current: Math.round(this.missionProgress),
            target: this.activeMission.targetValue,
            timeRemaining: Math.ceil(this.missionTimeRemaining),
            completed: this.missionCompleted,
            failed: this.missionFailed,
            failReason: this.missionFailReason,
            rewardCash: this.activeMission.rewardCash,
          }
        : null,
      toast: this.toast,
      webglError: this.webglError,
    });
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.boundResize);

    this.keyboard.dispose();
    this.gyro.stop();
    this.audio.dispose();

    this.clearMissionEntities();
    this.detachMountedRider();
    this.detachVehicleHeadlights();
    if (this.weatherSystem) this.weatherSystem.dispose();
    if (this.activeWeaponRig) this.activeWeaponRig.dispose();
    if (this.car) this.car.dispose();
    if (this.character) this.character.dispose();
    if (this.biome) this.biome.dispose();
    if (this.skyTex) this.skyTex.dispose();
    if (this.shadowTex) this.shadowTex.dispose();
    if (this.projGeo) this.projGeo.dispose();
    if (this.projMat) this.projMat.dispose();
    if (this.enemyProjMat) this.enemyProjMat.dispose();
    if (this.explosionGeo) this.explosionGeo.dispose();
    if (this.partGeo) this.partGeo.dispose();
    if (this.dustMat) this.dustMat.dispose();
    if (this.sparkMat) this.sparkMat.dispose();

    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.boundContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this.boundContextRestored);
      this.renderer.dispose();
    }
  }
}

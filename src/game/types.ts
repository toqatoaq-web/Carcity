export type ControlMode = 'arrows' | 'gyro' | 'wheel';

export type TerrainType = 'city' | 'desert' | 'coast' | 'snow';

export type WeatherType = 'day' | 'sunset' | 'night' | 'stormy';

export type PlayMode = 'driving' | 'on_foot';

export type ScreenMode = 'menu' | 'playing' | 'paused';

export type VehicleCategory = 'car' | 'suv' | 'moto' | 'bicycle';

export interface VehicleSpec {
  id: string;
  name: string;
  subtitle: string;
  category: VehicleCategory;
  imageUrl: string;
  fallbackImageUrl: string;
  /** Optional adaptive chroma-key brightness threshold for studio backdrops */
  chromaTolerance?: number;
  price: number;
  bodyColor: string;
  accentColor: string;
  caliperColor: string;
  maxSpeedKmh: number;
  acceleration: number;
  handling: number;
  nitroPower: number;
  brakePower: number;
  /** Collision absorption & toughness multiplier (higher = less bounce/shake) */
  durability: number;
  /** Extra grip bonus on desert/snow off-road terrains */
  offroadBonus: number;
  /** Maximum side lean angle in radians (used by motorcycle & bicycle) */
  leanAngleMax: number;
  /** Whether the vehicle shows combustion NOS flames */
  hasExhaustFlames: boolean;
  /** Real visual stat scores (0-100) computed from actual physics specs */
  stats: {
    speed: number;
    accel: number;
    handling: number;
    nitro: number;
    durability: number;
  };
}

export type WheelStyle = 'offroad' | 'sport' | 'mesh' | 'slick';
export type PaintFinish = 'glossy' | 'matte' | 'carbon';
export type RideHeight = 'low' | 'normal' | 'high';
export type AeroStyle = 'none' | 'lip' | 'gt' | 'pro';

export interface UpgradeLevels {
  engine: number; // 0..5 (Power +HP & Acceleration)
  transmission: number; // 0..5 (Top Speed & Gears)
  nitro: number; // 0..5 (Nitro capacity, power & recharge)
  handling: number; // 0..5 (Tires Grip & Handling)
  brakes: number; // 0..5 (Braking & Stability)
  aero: number; // 0..5 (Spoiler/Bumper Downforce)
  /** Visual & stance customizations saved independently per vehicle */
  wheelStyle?: WheelStyle;
  paintColor?: string;
  paintFinish?: PaintFinish;
  rideHeight?: RideHeight;
  aeroStyle?: AeroStyle;
}

export type UpgradeKey = 'engine' | 'transmission' | 'nitro' | 'handling' | 'brakes' | 'aero';

export interface TerrainConfig {
  id: TerrainType;
  name: string;
  friction: number; // 1.0 = city asphalt, lower = more drift/slide
  drag: number;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  groundColor: string;
  roadColor: string;
  stripeColor: string;
  curbA: string;
  curbB: string;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  exposure: number;
  summary: string;
}

export interface DriverSpec {
  id: string;
  name: string;
  role: string;
  row: 0 | 1;
  col: 0 | 1 | 2 | 3;
  /** Normalized crop rect (0..1) inside the 2x4 character sheet, ignoring title */
  crop: { x: number; y: number; w: number; h: number };
  palette: {
    skin: string;
    hair: string;
    top: string;
    topAccent: string;
    pants: string;
    shoes: string;
    glove: string;
    accessoryColor?: string;
    emissiveAccent?: string;
  };
  accessory:
    | 'helmet_red'
    | 'cap_purple'
    | 'visor_cyber'
    | 'goggles_desert'
    | 'goggles_mechanic'
    | 'cap_yellow'
    | 'goggles_veteran'
    | 'helmet_pink';
  hairStyle: 'short' | 'long_purple' | 'fade' | 'messy' | 'ponytail';
  hasBeard?: boolean;
}

export type WeaponId =
  | 'rpg'
  | 'assault_rifle'
  | 'minigun'
  | 'plasma_rifle'
  | 'shotgun'
  | 'heavy_mg'
  | 'grenade_launcher'
  | 'sniper';

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  shortName: string;
  description: string;
  row: 0 | 1;
  col: 0 | 1 | 2 | 3;
  /** Normalized crop rect (0..1) inside the 2x4 weapon sheet */
  crop: { x: number; y: number; w: number; h: number };
  fireRateSec: number;
  damage: number;
  vehicleDamageMult: number;
  projectileSpeed: number;
  projectileLife: number;
  pellets: number;
  spreadRad: number;
  blastRadius: number;
  gravityArc: number;
  recoil: number;
  zoomFov?: number;
  muzzleColor: string;
  projectileColor: string;
  projectileRadius: number;
  hasSpinBarrel?: boolean;
  /** Optional relative stat scores (0..100) for weapon wheel HUD */
  stats: {
    power: number;
    rate: number;
    range: number;
  };
}

export interface SaveData {
  playerName: string;
  cash: number;
  ownedVehicles: string[];
  selectedVehicleId: string;
  selectedCharacterId: string;
  selectedWeaponId: WeaponId;
  upgrades: Record<string, UpgradeLevels>;
  completedMissions: string[];
  controlMode: ControlMode;
  gyroSensitivity: number; // 0.6 .. 2.0
  gyroAutoAccel: boolean;
  audioEnabled: boolean;
  selectedTerrain: TerrainType;
  selectedWeather: WeatherType;
  totalDistanceKm: number;
  bestSpeedKmh: number;
  bestDriftScore: number;
}

export interface MissionProgressSnapshot {
  id: string;
  title: string;
  objectiveLabel: string;
  phaseHint?: string;
  current: number;
  target: number;
  timeRemaining: number;
  completed: boolean;
  failed: boolean;
  failReason?: string;
  rewardCash: number;
}

export interface HudSnapshot {
  speedKmh: number;
  gear: number;
  rpmRatio: number; // 0..1
  nitro: number; // 0..100
  nitroActive: boolean;
  drifting: boolean;
  driftPoints: number;
  playMode: PlayMode;
  nearVehicle: boolean;
  distanceToVehicle: number;
  terrain: TerrainType;
  weather: WeatherType;
  cash: number;
  headingDeg: number;
  steerVisual: number; // -1..1
  gyroAngleDeg: number;
  playerHealth: number;
  playerMaxHealth: number;
  vehicleHealth: number;
  vehicleMaxHealth: number;
  selectedWeaponId: WeaponId;
  sniperZoom: boolean;
  enemiesRemaining: number;
  enemyVehiclesRemaining: number;
  mission: MissionProgressSnapshot | null;
  toast: { id: number; text: string; tone: 'info' | 'success' | 'warning' } | null;
  webglError: string | null;
}

export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  terrain: TerrainType;
  mode: PlayMode;
  type: 'gates' | 'drift_speed' | 'gang_eliminate' | 'destroy_vehicles';
  targetValue: number;
  timeLimitSec: number;
  rewardCash: number;
  unitLabel: string;
  recommendedWeapon?: WeaponId;
}

import type {
  AeroStyle,
  PaintFinish,
  RideHeight,
  SaveData,
  TerrainConfig,
  TerrainType,
  UpgradeKey,
  UpgradeLevels,
  VehicleSpec,
  WeaponId,
  WeatherType,
  WheelStyle,
} from './types';
import { CHARACTER_SPECS, getCharacterSpec } from './characters';
import { VEHICLE_SPECS } from './vehicles';
import { getWeaponSpec, WEAPON_SPECS } from './weapons';

export const STORAGE_KEY = 'mirage_velocity_save_v1';

export const VEHICLES: VehicleSpec[] = VEHICLE_SPECS;
export { CHARACTER_SPECS, getCharacterSpec, WEAPON_SPECS, getWeaponSpec };

const ALL_VEHICLE_IDS = VEHICLE_SPECS.map((v) => v.id);
const ALL_CHARACTER_IDS = CHARACTER_SPECS.map((c) => c.id);
const ALL_WEAPON_IDS: WeaponId[] = WEAPON_SPECS.map((w) => w.id);

export const TERRAINS: Record<TerrainType, TerrainConfig> = {
  city: {
    id: 'city',
    name: 'أسفلت المدينة',
    friction: 1.0,
    drag: 0.992,
    skyTop: '#071329',
    skyBottom: '#1c355e',
    fogColor: '#142646',
    fogDensity: 0.0024,
    groundColor: '#1e293b',
    roadColor: '#1b2028',
    stripeColor: '#e2e8f0',
    curbA: '#ef4444',
    curbB: '#e2e8f0',
    sunColor: '#ffe4b5',
    sunIntensity: 2.2,
    hemiSky: '#60a5fa',
    hemiGround: '#1e293b',
    hemiIntensity: 1.15,
    exposure: 1.12,
    summary: 'تماسك عالٍ · مثالية للسرعة القصوى',
  },
  desert: {
    id: 'desert',
    name: 'صحراء وطرق وعرة',
    friction: 0.72,
    drag: 0.988,
    skyTop: '#2b5876',
    skyBottom: '#e9a96b',
    fogColor: '#d99e6a',
    fogDensity: 0.0028,
    groundColor: '#c28d52',
    roadColor: '#6f543c',
    stripeColor: '#f8e1a6',
    curbA: '#d97706',
    curbB: '#fef3c7',
    sunColor: '#ffd99a',
    sunIntensity: 2.8,
    hemiSky: '#fde68a',
    hemiGround: '#8b5a2b',
    hemiIntensity: 1.0,
    exposure: 1.08,
    summary: 'تماسك متوسط · انزلاق رملي ممتع',
  },
  coast: {
    id: 'coast',
    name: 'ساحل وجزر',
    friction: 0.86,
    drag: 0.991,
    skyTop: '#0c4a6e',
    skyBottom: '#7dd3fc',
    fogColor: '#56b4d3',
    fogDensity: 0.0022,
    groundColor: '#d8c392',
    roadColor: '#374151',
    stripeColor: '#fef9c3',
    curbA: '#0ea5e9',
    curbB: '#f8fafc',
    sunColor: '#fff5d6',
    sunIntensity: 2.6,
    hemiSky: '#bae6fd',
    hemiGround: '#0e7490',
    hemiIntensity: 1.2,
    exposure: 1.1,
    summary: 'تماسك جيد · طريق بحري مفتوح',
  },
  snow: {
    id: 'snow',
    name: 'ثلوج وجبال',
    friction: 0.45,
    drag: 0.994,
    skyTop: '#1e3a5f',
    skyBottom: '#cbd5e1',
    fogColor: '#b7c9dc',
    fogDensity: 0.0032,
    groundColor: '#dce6f2',
    roadColor: '#4c5c70',
    stripeColor: '#e0f2fe',
    curbA: '#38bdf8',
    curbB: '#f8fafc',
    sunColor: '#eef6ff',
    sunIntensity: 2.35,
    hemiSky: '#e0f2fe',
    hemiGround: '#64748b',
    hemiIntensity: 1.35,
    exposure: 1.06,
    summary: 'تماسك منخفض · دريفت جليدي واسع',
  },
};

export const TERRAIN_LIST: TerrainConfig[] = [
  TERRAINS.city,
  TERRAINS.desert,
  TERRAINS.coast,
  TERRAINS.snow,
];

export const UPGRADE_META: { key: UpgradeKey; label: string; desc: string; baseCost: number }[] = [
  { key: 'engine', label: 'المحرك والماطور', desc: 'زيادة القوة (+HP) والتسارع (+Acceleration)', baseCost: 600 },
  { key: 'transmission', label: 'السرعة وناقل الحركة', desc: 'رفع السرعة القصوى ونعومة نقلات الجير', baseCost: 580 },
  { key: 'nitro', label: 'النيترو والتيربو', desc: 'زيادة سعة وقوة Boost وسرعة إعادة التعبئة', baseCost: 550 },
  { key: 'handling', label: 'الإطارات والجنوط', desc: 'رفع التماسك (+Grip) والتحكم (+Handling)', baseCost: 500 },
  { key: 'brakes', label: 'الفرامل والتعليق', desc: 'رفع قوة الفرامل (+Braking) والثبات (+Stability)', baseCost: 480 },
  { key: 'aero', label: 'الجناح والانسيابية', desc: 'رفع الضغط السفلي (+Downforce) والثبات عند السرعة', baseCost: 520 },
];

export const PAINT_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'red', label: 'أحمر', hex: '#dc2626' },
  { id: 'blue', label: 'أزرق', hex: '#1d4ed8' },
  { id: 'yellow', label: 'أصفر', hex: '#eab308' },
  { id: 'orange', label: 'برتقالي', hex: '#ea580c' },
  { id: 'green', label: 'أخضر', hex: '#16a34a' },
  { id: 'black', label: 'أسود', hex: '#14171d' },
  { id: 'white', label: 'أبيض', hex: '#f1f5f9' },
];

export const PAINT_FINISHES: { id: PaintFinish; label: string }[] = [
  { id: 'glossy', label: 'لامع' },
  { id: 'matte', label: 'مطفي' },
  { id: 'carbon', label: 'كاربون فايبر' },
];

export const WHEEL_STYLES: { id: WheelStyle; label: string; desc: string; price: number }[] = [
  { id: 'offroad', label: 'طرق وعرة', desc: 'تماسك عالٍ بالرمل والثلج', price: 300 },
  { id: 'sport', label: 'رياضي', desc: 'متوازن للشارع والدريفت', price: 0 },
  { id: 'mesh', label: 'شبك', desc: 'استجابة توجيه دقيقة', price: 420 },
  { id: 'slick', label: 'سباق أملس', desc: 'أقصى تماسك على الأسفلت', price: 560 },
];

export const RIDE_HEIGHTS: { id: RideHeight; label: string }[] = [
  { id: 'low', label: 'منخفض' },
  { id: 'normal', label: 'قياسي' },
  { id: 'high', label: 'مرتفع' },
];

export const AERO_STYLES: { id: AeroStyle; label: string; bonus: string }[] = [
  { id: 'none', label: 'بدون جناح', bonus: 'قياسي' },
  { id: 'lip', label: 'شفة أمامية + جناح خفيف', bonus: '+8% Downforce' },
  { id: 'gt', label: 'جناح GT رياضي', bonus: '+16% Downforce' },
  { id: 'pro', label: 'طقم انسيابية Pro', bonus: '+24% Downforce' },
];

export function getUpgradeCost(key: UpgradeKey, currentLevel: number): number {
  const meta = UPGRADE_META.find((u) => u.key === key);
  const base = meta ? meta.baseCost : 500;
  return Math.round(base * Math.pow(1.55, currentLevel));
}

export function createEmptyUpgrades(): UpgradeLevels {
  return {
    engine: 0,
    transmission: 0,
    nitro: 0,
    handling: 0,
    brakes: 0,
    aero: 0,
    wheelStyle: 'sport',
    paintFinish: 'glossy',
    rideHeight: 'normal',
    aeroStyle: 'none',
  };
}

/** Computes live 0..100 stat bar values combining base vehicle physics + upgrades + visual tuning */
export function computeEffectiveVehicleStats(spec: VehicleSpec, up: UpgradeLevels) {
  const wheelGripBonus = up.wheelStyle === 'slick' ? 6 : up.wheelStyle === 'mesh' ? 4 : up.wheelStyle === 'offroad' ? 3 : 0;
  const aeroBonus = up.aeroStyle === 'pro' ? 6 : up.aeroStyle === 'gt' ? 4 : up.aeroStyle === 'lip' ? 2 : 0;
  const heightBonus = up.rideHeight === 'low' ? 3 : up.rideHeight === 'high' ? -1 : 0;

  const speed = Math.min(100, Math.round(spec.stats.speed + up.transmission * 3.8 + up.engine * 1.4));
  const accel = Math.min(100, Math.round(spec.stats.accel + up.engine * 4.0 + up.transmission * 1.6));
  const handling = Math.min(
    100,
    Math.round(spec.stats.handling + up.handling * 3.4 + up.brakes * 1.2 + up.aero * 1.8 + wheelGripBonus + aeroBonus + heightBonus),
  );
  const nitro = Math.min(100, Math.round(spec.stats.nitro + up.nitro * 4.8));
  const maxSpeedKmh = Math.round(spec.maxSpeedKmh * (1 + up.transmission * 0.065 + up.engine * 0.025));

  return { speed, accel, handling, nitro, maxSpeedKmh };
}

export function createDefaultSaveData(): SaveData {
  return {
    playerName: 'سائق محترف',
    cash: 3500,
    ownedVehicles: [...ALL_VEHICLE_IDS],
    selectedVehicleId: 'bmw_m8',
    selectedCharacterId: 'red_racer',
    selectedWeaponId: 'assault_rifle',
    upgrades: {
      bmw_m8: createEmptyUpgrades(),
    },
    completedMissions: [],
    controlMode: 'arrows',
    gyroSensitivity: 1.2,
    gyroAutoAccel: true,
    audioEnabled: true,
    selectedTerrain: 'city',
    selectedWeather: 'day',
    totalDistanceKm: 0,
    bestSpeedKmh: 0,
    bestDriftScore: 0,
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createDefaultSaveData();

    // Ensure all 7 vehicles are available to test/drive immediately
    const ownedSet = new Set<string>(ALL_VEHICLE_IDS);
    if (Array.isArray(parsed.ownedVehicles)) {
      for (const id of parsed.ownedVehicles) {
        if (typeof id === 'string' && ALL_VEHICLE_IDS.includes(id)) {
          ownedSet.add(id);
        }
      }
    }

    const legacyMap: Record<string, string> = {
      viper_gt: 'bmw_m8',
      ember_rs: 'audi_r8',
      onyx_v12: 'lamborghini_revuelto',
    };
    const rawSelected = typeof parsed.selectedVehicleId === 'string' ? parsed.selectedVehicleId : 'bmw_m8';
    const mappedSelected = legacyMap[rawSelected] ?? rawSelected;
    const selectedVehicleId = ALL_VEHICLE_IDS.includes(mappedSelected) ? mappedSelected : 'bmw_m8';

    const rawChar = typeof parsed.selectedCharacterId === 'string' ? parsed.selectedCharacterId : 'red_racer';
    const selectedCharacterId = ALL_CHARACTER_IDS.includes(rawChar) ? rawChar : 'red_racer';

    const rawWeapon = parsed.selectedWeaponId;
    const selectedWeaponId: WeaponId =
      typeof rawWeapon === 'string' && (ALL_WEAPON_IDS as string[]).includes(rawWeapon)
        ? (rawWeapon as WeaponId)
        : 'assault_rifle';

    const terrain: TerrainType =
      parsed.selectedTerrain && parsed.selectedTerrain in TERRAINS
        ? parsed.selectedTerrain
        : 'city';

    const weather: WeatherType =
      parsed.selectedWeather === 'day' ||
      parsed.selectedWeather === 'sunset' ||
      parsed.selectedWeather === 'night' ||
      parsed.selectedWeather === 'stormy'
        ? parsed.selectedWeather
        : 'day';

    const controlMode =
      parsed.controlMode === 'arrows' || parsed.controlMode === 'gyro' || parsed.controlMode === 'wheel'
        ? parsed.controlMode
        : 'arrows';

    const upgrades: Record<string, UpgradeLevels> = { ...defaults.upgrades };
    if (parsed.upgrades && typeof parsed.upgrades === 'object') {
      for (const [k, v] of Object.entries(parsed.upgrades)) {
        const mappedKey = legacyMap[k] ?? k;
        if (v && typeof v === 'object') {
          const raw = v as Partial<UpgradeLevels>;
          upgrades[mappedKey] = {
            engine: clampLevel(raw.engine),
            transmission: clampLevel(raw.transmission),
            nitro: clampLevel(raw.nitro),
            handling: clampLevel(raw.handling),
            brakes: clampLevel(raw.brakes),
            aero: clampLevel(raw.aero),
            wheelStyle:
              raw.wheelStyle === 'offroad' ||
              raw.wheelStyle === 'sport' ||
              raw.wheelStyle === 'mesh' ||
              raw.wheelStyle === 'slick'
                ? raw.wheelStyle
                : 'sport',
            paintColor: typeof raw.paintColor === 'string' && raw.paintColor.startsWith('#') ? raw.paintColor : undefined,
            paintFinish:
              raw.paintFinish === 'glossy' || raw.paintFinish === 'matte' || raw.paintFinish === 'carbon'
                ? raw.paintFinish
                : mappedKey === 'range_rover'
                ? 'matte'
                : 'glossy',
            rideHeight:
              raw.rideHeight === 'low' || raw.rideHeight === 'normal' || raw.rideHeight === 'high'
                ? raw.rideHeight
                : 'normal',
            aeroStyle:
              raw.aeroStyle === 'none' || raw.aeroStyle === 'lip' || raw.aeroStyle === 'gt' || raw.aeroStyle === 'pro'
                ? raw.aeroStyle
                : mappedKey === 'lamborghini_revuelto' || mappedKey === 'audi_r8'
                ? 'gt'
                : 'none',
          };
        }
      }
    }

    return {
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim()
          ? parsed.playerName.trim().slice(0, 24)
          : defaults.playerName,
      cash:
        typeof parsed.cash === 'number' && Number.isFinite(parsed.cash)
          ? Math.max(0, Math.round(parsed.cash))
          : defaults.cash,
      ownedVehicles: Array.from(ownedSet),
      selectedVehicleId,
      selectedCharacterId,
      selectedWeaponId,
      upgrades,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions.filter((id): id is string => typeof id === 'string')
        : [],
      controlMode,
      gyroSensitivity:
        typeof parsed.gyroSensitivity === 'number' && Number.isFinite(parsed.gyroSensitivity)
          ? Math.min(2.0, Math.max(0.6, parsed.gyroSensitivity))
          : defaults.gyroSensitivity,
      gyroAutoAccel: typeof parsed.gyroAutoAccel === 'boolean' ? parsed.gyroAutoAccel : defaults.gyroAutoAccel,
      audioEnabled: typeof parsed.audioEnabled === 'boolean' ? parsed.audioEnabled : defaults.audioEnabled,
      selectedTerrain: terrain,
      selectedWeather: weather,
      totalDistanceKm:
        typeof parsed.totalDistanceKm === 'number' && Number.isFinite(parsed.totalDistanceKm)
          ? Math.max(0, parsed.totalDistanceKm)
          : 0,
      bestSpeedKmh:
        typeof parsed.bestSpeedKmh === 'number' && Number.isFinite(parsed.bestSpeedKmh)
          ? Math.max(0, Math.round(parsed.bestSpeedKmh))
          : 0,
      bestDriftScore:
        typeof parsed.bestDriftScore === 'number' && Number.isFinite(parsed.bestDriftScore)
          ? Math.max(0, Math.round(parsed.bestDriftScore))
          : 0,
    };
  } catch {
    return createDefaultSaveData();
  }
}

function clampLevel(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(5, Math.floor(val)));
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getVehicleSpec(id: string): VehicleSpec {
  return VEHICLE_SPECS.find((v) => v.id === id) ?? VEHICLE_SPECS[0];
}

export function getVehicleUpgrades(save: SaveData, vehicleId: string): UpgradeLevels {
  const existing = save.upgrades[vehicleId];
  const base = createEmptyUpgrades();
  if (!existing) {
    return {
      ...base,
      paintFinish: vehicleId === 'range_rover' ? 'matte' : 'glossy',
      aeroStyle: vehicleId === 'lamborghini_revuelto' || vehicleId === 'audi_r8' ? 'gt' : 'none',
    };
  }
  return {
    ...base,
    ...existing,
    engine: clampLevel(existing.engine),
    transmission: clampLevel(existing.transmission),
    nitro: clampLevel(existing.nitro),
    handling: clampLevel(existing.handling),
    brakes: clampLevel(existing.brakes),
    aero: clampLevel(existing.aero),
    wheelStyle: existing.wheelStyle ?? 'sport',
    paintFinish: existing.paintFinish ?? (vehicleId === 'range_rover' ? 'matte' : 'glossy'),
    rideHeight: existing.rideHeight ?? 'normal',
    aeroStyle: existing.aeroStyle ?? (vehicleId === 'lamborghini_revuelto' || vehicleId === 'audi_r8' ? 'gt' : 'none'),
  };
}

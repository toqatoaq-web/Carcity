import type { MissionDefinition } from './types';

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'gate_rush',
    title: 'سباق البوابات الزمنية',
    description: 'اقطع 6 بوابات ضوئية متتالية على أسفلت المدينة بسيارتك قبل نفاد الوقت.',
    terrain: 'city',
    mode: 'driving',
    type: 'gates',
    targetValue: 6,
    timeLimitSec: 48,
    rewardCash: 1500,
    unitLabel: 'بوابة',
  },
  {
    id: 'desert_drift_speed',
    title: 'تحدي الدريفت والسرعة',
    description: 'اجمع 450 نقطة من الدريفت والقيادة عالية السرعة في الصحراء الوعرة.',
    terrain: 'desert',
    mode: 'driving',
    type: 'drift_speed',
    targetValue: 450,
    timeLimitSec: 55,
    rewardCash: 1900,
    unitLabel: 'نقطة',
  },
  {
    id: 'gang_showdown',
    title: 'تصفية أفراد العصابة',
    description: 'انزل من المركبة وصفِّ 5 من أفراد العصابة المسلحين (بشارات حمراء) ثم عُد إلى سيارتك للهروب.',
    terrain: 'city',
    mode: 'on_foot',
    type: 'gang_eliminate',
    targetValue: 5,
    timeLimitSec: 95,
    rewardCash: 2600,
    unitLabel: 'عدو',
    recommendedWeapon: 'assault_rifle',
  },
  {
    id: 'convoy_destroy',
    title: 'تدمير مركبات العدو',
    description: 'دمّر 3 مركبات معادية مدرعة باستخدام الرشاش المزدوج الثقيل أو قاذف RPG.',
    terrain: 'coast',
    mode: 'driving',
    type: 'destroy_vehicles',
    targetValue: 3,
    timeLimitSec: 85,
    rewardCash: 3200,
    unitLabel: 'مركبة',
    recommendedWeapon: 'heavy_mg',
  },
];

export function getMissionById(id: string): MissionDefinition | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function getNextMissionId(currentId: string): string | null {
  const idx = MISSIONS.findIndex((m) => m.id === currentId);
  if (idx === -1) return MISSIONS[0]?.id ?? null;
  if (idx + 1 < MISSIONS.length) return MISSIONS[idx + 1].id;
  return null;
}

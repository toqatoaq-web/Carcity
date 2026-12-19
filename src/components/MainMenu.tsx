import React from 'react';
import { CarFront, Flag, Play, Settings, SlidersHorizontal, User, Wrench } from 'lucide-react';
import { getCharacterSpec, getVehicleSpec, TERRAIN_LIST, TERRAINS } from '../game/storage';
import type { ControlMode, SaveData, TerrainType, WeatherType } from '../game/types';
import { ClockDisplay } from './ClockDisplay';
import { PWAInstallButton } from './PWAInstallButton';
import { WeatherPicker } from './WeatherPicker';

interface MainMenuProps {
  save: SaveData;
  onStartFreeRoam: () => void;
  onOpenGarage: () => void;
  onOpenUpgrade: () => void;
  onOpenCharacters: () => void;
  onOpenMissions: () => void;
  onOpenSettings: () => void;
  onSelectTerrain: (terrain: TerrainType) => void;
  onSelectWeather: (weather: WeatherType) => void;
}

const CONTROL_LABELS: Record<ControlMode, string> = {
  arrows: 'أسهم + دواسة بنزين',
  gyro: 'تحريك الهاتف (Gyro)',
  wheel: 'دركسيون دائري + بنزين',
};

export const MainMenu: React.FC<MainMenuProps> = ({
  save,
  onStartFreeRoam,
  onOpenGarage,
  onOpenUpgrade,
  onOpenCharacters,
  onOpenMissions,
  onOpenSettings,
  onSelectTerrain,
  onSelectWeather,
}) => {
  const activeVehicle = getVehicleSpec(save.selectedVehicleId);
  const activeDriver = getCharacterSpec(save.selectedCharacterId);
  const activeTerrain = TERRAINS[save.selectedTerrain];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Subtle edge vignette scrim for legible Arabic overlay over live 3D orbiting scene */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at 35% 50%, rgba(6,11,22,0.06) 0%, rgba(6,11,22,0.58) 72%, rgba(4,8,18,0.82) 100%)',
        }}
      />

      {/* Top Row: Brand Title + Live 12h Clock & Date + Quick Actions */}
      <header className="pointer-events-auto flex flex-wrap items-start justify-between gap-4">
        <div className="glass-hud rounded-2xl px-4 py-3 flex items-center gap-4">
          <ClockDisplay />
          <div className="h-9 w-px bg-slate-600/50" />
          <div className="text-right">
            <div className="text-[11px] text-slate-400">الرصيد المتاح</div>
            <div className="font-num text-xl font-bold text-emerald-300">
              ${save.cash.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onOpenSettings}
            className="glass-hud glass-btn flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            <Settings className="w-4 h-4 text-sky-400" />
            <span>الإعدادات</span>
          </button>
        </div>
      </header>

      {/* Center Focal Anchor: Right-aligned compact glass hub leaving the 3D car clearly visible! */}
      <div className="pointer-events-auto w-full max-w-md glass-panel rounded-3xl p-5 sm:p-6 flex flex-col gap-4 my-auto">
        <div>
          <div className="text-xs font-semibold text-sky-300 mb-1">
            مرحباً {save.playerName} · {activeTerrain.name}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            سراب السرعة
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            سباق وأكشن عالم مفتوح ثلاثي الأبعاد مع قيادة عالية السرعة، نيترو، دريفت، ونزول حر من المركبة.
          </p>
        </div>

        {/* Active vehicle metadata (clean unboxed text) */}
        <div className="flex items-center flex-wrap gap-2 text-xs text-slate-300 border-y border-slate-700/60 py-2.5">
          <span className="inline-flex items-center gap-1.5 font-bold text-white">
            <CarFront className="w-4 h-4 text-sky-400" />
            {activeVehicle.name}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="inline-flex items-center gap-1 text-sky-200">
            <User className="w-3.5 h-3.5 text-sky-400" />
            {activeDriver.name}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="inline-flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            {CONTROL_LABELS[save.controlMode]}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-num text-slate-300">أعلى سرعة {save.bestSpeedKmh} كم/س</span>
        </div>

        {/* Primary Play Action */}
        <button
          type="button"
          onClick={onStartFreeRoam}
          className="w-full rounded-2xl py-3.5 px-5 bg-gradient-to-l from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-[0_12px_28px_rgba(14,165,233,0.4)] transition active:scale-[0.98] cursor-pointer"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>ابدأ اللعب الحر</span>
        </button>

        {/* Secondary Navigation */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenGarage}
            className="glass-btn rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <CarFront className="w-4 h-4 text-amber-400 shrink-0" />
            <span>المركبات (7)</span>
          </button>
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="rounded-xl py-2.5 px-2 text-xs sm:text-sm font-extrabold bg-gradient-to-l from-sky-500/22 to-amber-500/18 border border-sky-400/60 hover:border-sky-300 text-sky-100 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition"
          >
            <Wrench className="w-4 h-4 text-sky-300 shrink-0" />
            <span>ترقية وتطوير السيارة</span>
          </button>
          <button
            type="button"
            onClick={onOpenCharacters}
            className="glass-btn rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <User className="w-4 h-4 text-sky-400 shrink-0" />
            <span>اختر سائقك</span>
          </button>
          <button
            type="button"
            onClick={onOpenMissions}
            className="glass-btn rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Flag className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>المهام ({save.completedMissions.length}/4)</span>
          </button>
        </div>

        {/* Terrain Quick Selector */}
        <div>
          <div className="text-[11px] font-semibold text-slate-400 mb-2">اختيار الأرضية الفوري</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {TERRAIN_LIST.map((t) => {
              const selected = t.id === save.selectedTerrain;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTerrain(t.id)}
                  className={`rounded-xl px-2 py-2 text-xs font-bold border transition whitespace-nowrap truncate cursor-pointer ${
                    selected
                      ? 'bg-sky-500/25 border-sky-400/70 text-sky-200'
                      : 'bg-slate-900/55 border-slate-700/60 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {t.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weather & Sky Dome Visual Picker */}
        <div>
          <div className="text-[11px] font-semibold text-slate-400 mb-2">الطقس وأجواء السماء</div>
          <WeatherPicker
            selected={save.selectedWeather ?? 'day'}
            onSelect={onSelectWeather}
          />
        </div>
      </div>

      {/* Required Footer */}
      <footer className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300/90">
        <div className="glass-hud rounded-xl px-3.5 py-2 font-semibold text-slate-200">
          مع تحيات المطور Amir Lamay
        </div>
        <div className="hidden sm:flex items-center gap-2 text-slate-400 glass-hud rounded-xl px-3 py-2">
          <span>كمبيوتر:</span>
          <span className="font-num text-slate-200">WASD / الأسهم</span>
          <span aria-hidden="true">·</span>
          <span className="font-num text-slate-200">Space فرامل</span>
          <span aria-hidden="true">·</span>
          <span className="font-num text-slate-200">Shift نيترو</span>
          <span aria-hidden="true">·</span>
          <span className="font-num text-slate-200">E نزول/ركوب</span>
        </div>
      </footer>
    </div>
  );
};

import React from 'react';
import { Home, Play, RotateCcw, Settings } from 'lucide-react';
import { TERRAIN_LIST } from '../game/storage';
import type { ControlMode, TerrainType, WeatherType } from '../game/types';
import { WeatherPicker } from './WeatherPicker';

interface PauseModalProps {
  controlMode: ControlMode;
  terrain: TerrainType;
  weather: WeatherType;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onOpenSettings: () => void;
  onSelectControlMode: (mode: ControlMode) => void;
  onSelectTerrain: (terrain: TerrainType) => void;
  onSelectWeather: (weather: WeatherType) => void;
}

const CONTROL_BTNS: { id: ControlMode; label: string }[] = [
  { id: 'arrows', label: 'أسهم + بنزين' },
  { id: 'gyro', label: 'تحريك الهاتف' },
  { id: 'wheel', label: 'دركسيون دائري' },
];

export const PauseModal: React.FC<PauseModalProps> = ({
  controlMode,
  terrain,
  weather,
  onResume,
  onRestart,
  onMainMenu,
  onOpenSettings,
  onSelectControlMode,
  onSelectTerrain,
  onSelectWeather,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="glass-panel w-full max-w-md rounded-3xl p-6 text-right flex flex-col gap-4">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-white">إيقاف مؤقت</h2>
          <p className="text-xs text-slate-400 mt-1">يمكنك تبديل نظام التحكم أو الأرضية فوراً</p>
        </div>

        {/* Quick Control Mode Switcher */}
        <div>
          <div className="text-xs font-bold text-slate-300 mb-2">نظام التحكم</div>
          <div className="grid grid-cols-3 gap-1.5">
            {CONTROL_BTNS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectControlMode(c.id)}
                className={`rounded-xl py-2 px-1.5 text-xs font-bold border transition cursor-pointer ${
                  controlMode === c.id
                    ? 'bg-sky-500/25 border-sky-400/70 text-sky-200'
                    : 'bg-slate-900/55 border-slate-700/60 text-slate-300 hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Terrain Switcher */}
        <div>
          <div className="text-xs font-bold text-slate-300 mb-2">الأرضية</div>
          <div className="grid grid-cols-2 gap-1.5">
            {TERRAIN_LIST.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTerrain(t.id)}
                className={`rounded-xl py-2 px-2.5 text-xs font-bold border transition cursor-pointer ${
                  terrain === t.id
                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                    : 'bg-slate-900/55 border-slate-700/60 text-slate-300 hover:text-white'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Weather & Sky Switcher */}
        <div>
          <div className="text-xs font-bold text-slate-300 mb-2">الطقس وأجواء السماء</div>
          <WeatherPicker selected={weather} onSelect={onSelectWeather} />
        </div>

        <button
          type="button"
          onClick={onResume}
          className="w-full rounded-2xl py-3 bg-gradient-to-l from-sky-500 to-blue-600 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-slate-950" />
          <span>متابعة اللعب</span>
        </button>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onRestart}
            className="glass-btn rounded-xl py-2.5 text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="glass-btn rounded-xl py-2.5 text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>إعدادات</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="glass-btn rounded-xl py-2.5 text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>الرئيسية</span>
          </button>
        </div>
      </div>
    </div>
  );
};

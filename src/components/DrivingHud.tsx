import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Compass,
  Crosshair,
  DoorOpen,
  Flame,
  Layers,
  Moon,
  Pause,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sun,
  Sunset,
} from 'lucide-react';
import type { GameEngine } from '../game/engine';
import { TERRAIN_LIST, TERRAINS } from '../game/storage';
import { WEATHER_CONFIGS } from '../game/weather';
import type { ControlMode, HudSnapshot, TerrainType, WeaponId, WeatherType } from '../game/types';
import { MissionResultBanner } from './MissionResultBanner';
import { SteeringWheel } from './SteeringWheel';
import { WeaponWheel } from './WeaponWheel';
import { WeatherPicker } from './WeatherPicker';

interface DrivingHudProps {
  engine: GameEngine | null;
  hud: HudSnapshot;
  controlMode: ControlMode;
  gyroAutoAccel: boolean;
  onToggleGyroAutoAccel: () => void;
  onSwitchTerrain: (terrain: TerrainType) => void;
  onSwitchWeather: (weather: WeatherType) => void;
  onSelectWeapon: (weaponId: WeaponId) => void;
  onRetryMission: () => void;
  onNextMission: () => void;
  onPause: () => void;
  onRequestGyroPermission: () => void;
  gyroMessage: string | null;
}

export const DrivingHud: React.FC<DrivingHudProps> = ({
  engine,
  hud,
  controlMode,
  gyroAutoAccel,
  onToggleGyroAutoAccel,
  onSwitchTerrain,
  onSwitchWeather,
  onSelectWeapon,
  onRetryMission,
  onNextMission,
  onPause,
  onRequestGyroPermission,
  gyroMessage,
}) => {
  const [throttleDown, setThrottleDown] = useState(false);
  const [brakeDown, setBrakeDown] = useState(false);
  const [nitroDown, setNitroDown] = useState(false);
  const [fireDown, setFireDown] = useState(false);
  const [leftDown, setLeftDown] = useState(false);
  const [rightDown, setRightDown] = useState(false);
  const [terrainOpen, setTerrainOpen] = useState(false);
  const [weatherOpen, setWeatherOpen] = useState(false);

  const setDrivingInput = (
    patch: Partial<{
      throttle: boolean;
      brake: boolean;
      nitro: boolean;
      steerLeft: boolean;
      steerRight: boolean;
      analogSteer: number | null;
    }>,
  ) => {
    if (!engine) return;
    Object.assign(engine.input.driving, patch);
  };

  const makeHoldHandlers = (
    onChange: (active: boolean) => void,
    apply: (active: boolean) => void,
  ) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      onChange(true);
      apply(true);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      onChange(false);
      apply(false);
    },
    onPointerCancel: () => {
      onChange(false);
      apply(false);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const activeTerrain = TERRAINS[hud.terrain];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Top HUD Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Right side in RTL: Speedometer + Nitro + Mission */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="glass-hud rounded-2xl px-3.5 py-2 flex items-center gap-3.5">
            <div className="text-right">
              <div className="flex items-baseline gap-1" dir="ltr">
                <span className="font-num text-2xl sm:text-3xl font-bold leading-none text-white">
                  {hud.speedKmh}
                </span>
                <span className="text-[11px] font-semibold text-sky-400">KM/H</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-300 mt-1">
                <span className="font-num text-amber-300 font-bold">G{hud.gear}</span>
                <span aria-hidden="true">·</span>
                <span className="font-num text-emerald-300 font-semibold">${hud.cash.toLocaleString()}</span>
              </div>
            </div>
            {/* Nitro & Vehicle Health Bars */}
            <div className="w-24 sm:w-28 flex flex-col gap-1.5">
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-0.5">
                  <span className="text-amber-300">NOS</span>
                  <span className="font-num text-slate-200">{hud.nitro}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-900/90 overflow-hidden border border-slate-700/80">
                  <div
                    className="h-full rounded-full transition-[width] duration-75"
                    style={{
                      width: `${hud.nitro}%`,
                      background: hud.nitroActive
                        ? 'linear-gradient(90deg,#f97316,#fde047)'
                        : 'linear-gradient(90deg,#0284c7,#38bdf8)',
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-0.5">
                  <span className="text-emerald-300 flex items-center gap-0.5">
                    <Shield className="w-2.5 h-2.5" /> درع
                  </span>
                  <span className="font-num text-slate-200">
                    {Math.round((hud.vehicleHealth / Math.max(1, hud.vehicleMaxHealth)) * 100)}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-900/90 overflow-hidden border border-slate-700/80">
                  <div
                    className="h-full rounded-full transition-[width] duration-100"
                    style={{
                      width: `${Math.max(0, Math.min(100, (hud.vehicleHealth / Math.max(1, hud.vehicleMaxHealth)) * 100))}%`,
                      background:
                        hud.vehicleHealth / Math.max(1, hud.vehicleMaxHealth) <= 0.35
                          ? 'linear-gradient(90deg,#dc2626,#f87171)'
                          : 'linear-gradient(90deg,#059669,#34d399)',
                    }}
                  />
                </div>
              </div>
              {hud.drifting && hud.driftPoints > 0 && (
                <div className="text-[10px] font-bold text-amber-300 text-left font-num leading-none">
                  DRIFT +{hud.driftPoints}
                </div>
              )}
            </div>
          </div>

          {hud.mission && (
            <div className="glass-hud rounded-xl px-3 py-1.5 flex flex-col gap-0.5 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-white truncate max-w-[140px]">{hud.mission.title}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-num text-sky-300 font-semibold whitespace-nowrap">
                  {hud.mission.current}/{hud.mission.target} {hud.mission.objectiveLabel}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className={`font-num font-bold whitespace-nowrap ${hud.mission.timeRemaining <= 12 ? 'text-red-400' : 'text-amber-300'}`}>
                  {hud.mission.timeRemaining}ث
                </span>
              </div>
              {hud.mission.phaseHint && (
                <div className="text-[11px] font-bold text-amber-300">{hud.mission.phaseHint}</div>
              )}
            </div>
          )}

          <div className="sm:hidden">
            <WeaponWheel
              selectedWeaponId={hud.selectedWeaponId}
              onSelectWeapon={onSelectWeapon}
              compactTriggerOnly
            />
          </div>
        </div>

        {/* Left side in RTL: Exit Vehicle, Terrain Switcher, Pause */}
        <div className="pointer-events-auto flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => engine?.toggleVehicleMode()}
            className="glass-hud glass-btn touch-control flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-sky-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <DoorOpen className="w-4 h-4 text-sky-400" />
            <span>خروج</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setWeatherOpen((prev) => !prev);
                setTerrainOpen(false);
              }}
              className="glass-hud glass-btn touch-control flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="تغيير الطقس"
            >
              {hud.weather === 'day' && <Sun className="w-4 h-4 text-sky-300" />}
              {hud.weather === 'sunset' && <Sunset className="w-4 h-4 text-amber-300" />}
              {hud.weather === 'night' && <Moon className="w-4 h-4 text-indigo-300" />}
              {hud.weather === 'stormy' && <CloudRain className="w-4 h-4 text-slate-300" />}
              <span className="hidden sm:inline">{WEATHER_CONFIGS[hud.weather].shortName}</span>
            </button>
            {weatherOpen && (
              <div className="glass-panel absolute left-0 top-12 w-64 rounded-2xl p-2.5 z-40">
                <div className="text-[11px] font-bold text-slate-300 mb-2 text-right">اختيار الطقس والسماء</div>
                <WeatherPicker
                  compact
                  selected={hud.weather}
                  onSelect={(w) => {
                    onSwitchWeather(w);
                    setWeatherOpen(false);
                  }}
                />
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setTerrainOpen((prev) => !prev);
                setWeatherOpen(false);
              }}
              className="glass-hud glass-btn touch-control flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">{activeTerrain.name}</span>
              <span className="sm:hidden">الأرضية</span>
            </button>
            {terrainOpen && (
              <div className="glass-panel absolute left-0 top-12 w-52 rounded-2xl p-2 flex flex-col gap-1 z-40">
                {TERRAIN_LIST.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onSwitchTerrain(t.id);
                      setTerrainOpen(false);
                    }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      t.id === hud.terrain
                        ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{t.name}</span>
                      <span className="font-num text-[10px] text-slate-400">
                        {Math.round(t.friction * 100)}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => engine?.resetVehicleToTrack()}
            className="glass-hud glass-btn touch-control p-2 rounded-xl text-slate-200 cursor-pointer"
            aria-label="إعادة السيارة للطريق"
            title="إعادة السيارة للطريق (R)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onPause}
            className="glass-hud glass-btn touch-control p-2 rounded-xl text-white cursor-pointer"
            aria-label="إيقاف مؤقت"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Gyro Helper Strip (Only visible in Gyro mode) */}
      {controlMode === 'gyro' && (
        <div className="pointer-events-auto self-center flex flex-col items-center gap-1.5 mt-1">
          <div className="glass-hud rounded-2xl px-3 py-1.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                engine?.gyro.calibrate();
                engine?.pushToast('تمت معايرة زاوية الصفر للجيروسكوب', 'success');
              }}
              className="glass-btn touch-control flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-sky-200 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>معايرة الصفر</span>
            </button>

            <div className="relative w-24 h-2 rounded-full bg-slate-800 overflow-hidden" dir="ltr">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-400/60" />
              <div
                className="absolute top-0 bottom-0 w-3 rounded-full bg-sky-400 -translate-x-1/2"
                style={{ left: `${50 + Math.max(-46, Math.min(46, hud.steerVisual * 46))}%` }}
              />
            </div>

            <button
              type="button"
              onClick={onToggleGyroAutoAccel}
              className={`touch-control rounded-lg px-2.5 py-1 text-xs font-bold border transition cursor-pointer ${
                gyroAutoAccel
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-slate-800/70 border-slate-600/60 text-slate-300'
              }`}
            >
              بنزين تلقائي: {gyroAutoAccel ? 'تشغيل' : 'إيقاف'}
            </button>

            <button
              type="button"
              onClick={onRequestGyroPermission}
              className="glass-btn touch-control rounded-lg px-2 py-1 text-[11px] font-semibold text-amber-200 cursor-pointer"
            >
              إذن الحساس
            </button>
          </div>
          {gyroMessage && (
            <div className="glass-hud rounded-xl px-3 py-1 text-xs text-amber-200 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>{gyroMessage}</span>
            </div>
          )}
        </div>
      )}

      {/* Center Toast Notification */}
      {hud.toast && (
        <div
          key={hud.toast.id}
          className={`self-center my-auto glass-hud rounded-xl px-4 py-2 text-sm font-bold shadow-lg ${
            hud.toast.tone === 'success'
              ? 'text-emerald-300 border-emerald-400/40'
              : hud.toast.tone === 'warning'
              ? 'text-amber-300 border-amber-400/40'
              : 'text-sky-200 border-sky-400/40'
          }`}
        >
          {hud.toast.text}
        </div>
      )}

      {/* Bottom Controls Row — Explicit dir="ltr" so steering is ALWAYS on physical left and pedals ALWAYS on physical right */}
      <div className="flex items-end justify-between w-full gap-4 pb-1" dir="ltr">
        {/* LEFT SIDE: Steering Arrows OR Steering Wheel OR Gyro Status */}
        <div className="pointer-events-auto flex items-end gap-3">
          {controlMode === 'arrows' && (
            <>
              <button
                type="button"
                aria-label="توجيه لليسار"
                className={`touch-control glass-hud w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center transition ${
                  leftDown
                    ? 'scale-95 border-sky-400 bg-sky-500/30 shadow-[0_0_24px_rgba(56,189,248,0.45)]'
                    : ''
                }`}
                {...makeHoldHandlers(setLeftDown, (active) => setDrivingInput({ steerLeft: active }))}
              >
                <ChevronLeft className="w-11 h-11 text-white" />
              </button>
              <button
                type="button"
                aria-label="توجيه لليمين"
                className={`touch-control glass-hud w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center transition ${
                  rightDown
                    ? 'scale-95 border-sky-400 bg-sky-500/30 shadow-[0_0_24px_rgba(56,189,248,0.45)]'
                    : ''
                }`}
                {...makeHoldHandlers(setRightDown, (active) => setDrivingInput({ steerRight: active }))}
              >
                <ChevronRight className="w-11 h-11 text-white" />
              </button>
            </>
          )}

          {controlMode === 'wheel' && (
            <SteeringWheel
              onSteerChange={(steer) => setDrivingInput({ analogSteer: steer })}
            />
          )}

          {controlMode === 'gyro' && (
            <div className="glass-hud rounded-2xl px-4 py-3 text-center">
              <div className="text-xs text-slate-300 font-semibold">إمالة الهاتف للتوجيه</div>
              <div className="font-num text-lg font-bold text-sky-300 mt-0.5">
                {hud.gyroAngleDeg}°
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDE: Weapon Wheel Trigger + Fire + NOS + Brake/Drift + Realistic Metallic Gas Pedal */}
        <div className="pointer-events-auto flex items-end gap-2 sm:gap-3">
          <div className="hidden sm:flex flex-col items-center gap-1.5">
            <WeaponWheel
              selectedWeaponId={hud.selectedWeaponId}
              onSelectWeapon={onSelectWeapon}
              compactTriggerOnly
            />
          </div>

          {/* Mounted Weapon Fire Button (for Mission 4 & action combat while driving) */}
          <button
            type="button"
            aria-label="إطلاق النار من المركبة"
            className={`touch-control w-14 h-14 sm:w-16 sm:h-16 rounded-full flex flex-col items-center justify-center font-bold border-2 transition ${
              fireDown
                ? 'scale-95 bg-red-400 border-yellow-100 text-slate-950 shadow-[0_0_24px_rgba(239,68,68,0.75)]'
                : 'bg-gradient-to-br from-red-600/85 to-rose-800/85 border-red-300/75 text-white shadow-lg'
            }`}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              setFireDown(true);
              if (engine) {
                engine.input.onFoot.shoot = true;
                engine.triggerFire();
              }
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              setFireDown(false);
              if (engine) engine.input.onFoot.shoot = false;
            }}
            onPointerCancel={() => {
              setFireDown(false);
              if (engine) engine.input.onFoot.shoot = false;
            }}
          >
            <Crosshair className="w-5 h-5" />
            <span className="text-[9px] leading-none mt-0.5">نار</span>
          </button>

          {/* Nitro Button */}
          <button
            type="button"
            aria-label="نيترو NOS"
            className={`touch-control w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center font-bold border-2 transition ${
              nitroDown || hud.nitroActive
                ? 'nos-btn-active bg-gradient-to-br from-amber-400 to-orange-600 border-yellow-200 text-slate-950'
                : 'bg-gradient-to-br from-amber-500/80 to-orange-700/80 border-amber-300/70 text-white shadow-[0_8px_22px_rgba(245,158,11,0.35)]'
            }`}
            {...makeHoldHandlers(setNitroDown, (active) => setDrivingInput({ nitro: active }))}
          >
            <Flame className="w-6 h-6" />
            <span className="font-num text-[11px] leading-none mt-0.5">NOS</span>
          </button>

          {/* Brake / Drift Pedal */}
          <button
            type="button"
            aria-label="فرامل ودريفت"
            className={`touch-control w-16 h-20 sm:w-20 sm:h-24 rounded-xl flex flex-col items-center justify-center font-bold bg-gradient-to-b from-red-900/85 to-slate-950/90 border border-red-400/55 text-red-100 shadow-lg ${
              brakeDown ? 'brake-pedal-pressed' : ''
            }`}
            {...makeHoldHandlers(setBrakeDown, (active) => setDrivingInput({ brake: active }))}
          >
            <span className="text-xs font-bold">فرامل</span>
            <span className="text-[10px] text-red-300 mt-0.5">دريفت</span>
          </button>

          {/* Realistic Metallic Gas Pedal (always shown in arrows/wheel, optional in gyro when auto-accel is off) */}
          {(controlMode !== 'gyro' || !gyroAutoAccel) && (
            <button
              type="button"
              aria-label="دواسة البنزين"
              className={`touch-control metal-pedal w-18 h-28 sm:w-22 sm:h-36 rounded-2xl flex flex-col items-center justify-end pb-3 text-slate-100 ${
                throttleDown ? 'metal-pedal-pressed' : ''
              }`}
              {...makeHoldHandlers(setThrottleDown, (active) => setDrivingInput({ throttle: active }))}
            >
              <span className="text-xs font-extrabold tracking-wide drop-shadow">بنزين</span>
              <span className="font-num text-[10px] text-sky-300/90 mt-0.5">GAS</span>
            </button>
          )}
        </div>
      </div>

      {/* Mission Result Overlay */}
      {hud.mission && (
        <MissionResultBanner mission={hud.mission} onRetry={onRetryMission} onNext={onNextMission} />
      )}
    </div>
  );
};

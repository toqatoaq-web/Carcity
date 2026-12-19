import React, { useRef, useState } from 'react';
import { CarFront, CloudRain, Crosshair, Heart, Layers, Moon, Pause, Search, Sun, Sunset, Zap } from 'lucide-react';
import type { GameEngine } from '../game/engine';
import { TERRAIN_LIST, TERRAINS } from '../game/storage';
import { WEATHER_CONFIGS } from '../game/weather';
import type { HudSnapshot, TerrainType, WeaponId, WeatherType } from '../game/types';
import { MissionResultBanner } from './MissionResultBanner';
import { WeaponWheel } from './WeaponWheel';
import { WeatherPicker } from './WeatherPicker';

interface OnFootHudProps {
  engine: GameEngine | null;
  hud: HudSnapshot;
  onSwitchTerrain: (terrain: TerrainType) => void;
  onSwitchWeather: (weather: WeatherType) => void;
  onSelectWeapon: (weaponId: WeaponId) => void;
  onRetryMission: () => void;
  onNextMission: () => void;
  onPause: () => void;
}

export const OnFootHud: React.FC<OnFootHudProps> = ({
  engine,
  hud,
  onSwitchTerrain,
  onSwitchWeather,
  onSelectWeapon,
  onRetryMission,
  onNextMission,
  onPause,
}) => {
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [sprintDown, setSprintDown] = useState(false);
  const [shootDown, setShootDown] = useState(false);
  const [terrainOpen, setTerrainOpen] = useState(false);
  const [weatherOpen, setWeatherOpen] = useState(false);

  const joyPointerId = useRef<number | null>(null);
  const joyOrigin = useRef({ x: 0, y: 0 });
  const lookPointerId = useRef<number | null>(null);
  const lastLook = useRef({ x: 0, y: 0 });

  const maxJoyRadius = 42;

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    joyPointerId.current = null;
    setKnobPos({ x: 0, y: 0 });
    if (engine) {
      engine.input.onFoot.moveX = 0;
      engine.input.onFoot.moveY = 0;
    }
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    let dx = clientX - joyOrigin.current.x;
    let dy = clientY - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxJoyRadius) {
      dx = (dx / dist) * maxJoyRadius;
      dy = (dy / dist) * maxJoyRadius;
    }
    setKnobPos({ x: dx, y: dy });
    if (engine) {
      engine.input.onFoot.moveX = dx / maxJoyRadius;
      engine.input.onFoot.moveY = -dy / maxJoyRadius;
    }
  };

  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPointerId.current = e.pointerId;
    lastLook.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lastLook.current.x;
    const dy = e.clientY - lastLook.current.y;
    lastLook.current = { x: e.clientX, y: e.clientY };
    if (engine) {
      engine.input.onFoot.lookDeltaX += dx;
      engine.input.onFoot.lookDeltaY += dy;
    }
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    lookPointerId.current = null;
  };

  const activeTerrain = TERRAINS[hud.terrain];
  const hpPct = Math.max(0, Math.min(100, Math.round((hud.playerHealth / Math.max(1, hud.playerMaxHealth)) * 100)));
  const isSniper = hud.selectedWeaponId === 'sniper';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Right-side invisible touch camera look/aim pad */}
      <div
        className="pointer-events-auto fixed top-16 bottom-0 right-0 w-1/2 touch-control z-10"
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        aria-label="منطقة توجيه الكاميرا والتصويب"
      />

      {/* Crosshair / Sniper Precision Scope */}
      {hud.sniperZoom && isSniper ? (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-10">
          <div className="w-60 h-60 sm:w-72 sm:h-72 rounded-full border-2 border-sky-300/85 relative shadow-[0_0_0_2000px_rgba(3,7,18,0.58)]">
            <div className="absolute left-0 right-0 top-1/2 h-px bg-sky-300/75" />
            <div className="absolute top-0 bottom-0 left-1/2 w-px bg-sky-300/75" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-red-500" />
          </div>
        </div>
      ) : (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-10">
          <div className="w-7 h-7 rounded-full border border-sky-300/60 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="relative z-30 flex items-start justify-between gap-2">
        <div className="pointer-events-auto flex flex-col gap-1.5">
          <div className="glass-hud rounded-2xl px-3 py-2 flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <Heart className={`w-3.5 h-3.5 ${hpPct <= 35 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`} />
              <div className="w-20 sm:w-24 h-2.5 rounded-full bg-slate-900/90 overflow-hidden border border-slate-700/80">
                <div
                  className="h-full rounded-full transition-[width] duration-100"
                  style={{
                    width: `${hpPct}%`,
                    background:
                      hpPct <= 35
                        ? 'linear-gradient(90deg,#dc2626,#f87171)'
                        : 'linear-gradient(90deg,#059669,#34d399)',
                  }}
                />
              </div>
              <span className="font-num font-bold text-white text-[11px]">{hpPct}%</span>
            </div>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="font-num font-bold text-emerald-300">${hud.cash.toLocaleString()}</span>
            {!hud.nearVehicle && (
              <>
                <span aria-hidden="true" className="text-slate-500 hidden sm:inline">·</span>
                <span className="font-num text-slate-300 hidden sm:inline">السيارة {hud.distanceToVehicle}م</span>
              </>
            )}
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
                <span className={`font-num font-bold whitespace-nowrap ${hud.mission.timeRemaining <= 15 ? 'text-red-400' : 'text-amber-300'}`}>
                  {hud.mission.timeRemaining}ث
                </span>
              </div>
              {hud.mission.phaseHint && (
                <div className="text-[11px] font-bold text-amber-300">{hud.mission.phaseHint}</div>
              )}
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setWeatherOpen((prev) => !prev);
                setTerrainOpen(false);
              }}
              className="glass-hud glass-btn touch-control flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-white cursor-pointer"
              aria-label="تغيير الطقس"
            >
              {hud.weather === 'day' && <Sun className="w-4 h-4 text-sky-300" />}
              {hud.weather === 'sunset' && <Sunset className="w-4 h-4 text-amber-300" />}
              {hud.weather === 'night' && <Moon className="w-4 h-4 text-indigo-300" />}
              {hud.weather === 'stormy' && <CloudRain className="w-4 h-4 text-slate-300" />}
              <span className="hidden sm:inline">{WEATHER_CONFIGS[hud.weather].shortName}</span>
            </button>
            {weatherOpen && (
              <div className="glass-panel absolute left-0 top-12 w-60 rounded-2xl p-2.5 z-50">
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
          <button
            type="button"
            onClick={() => {
              setTerrainOpen((prev) => !prev);
              setWeatherOpen(false);
            }}
            className="glass-hud glass-btn touch-control flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">{activeTerrain.name}</span>
          </button>
          {terrainOpen && (
            <div className="glass-panel absolute left-0 top-12 w-48 rounded-2xl p-2 flex flex-col gap-1 z-50">
              {TERRAIN_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSwitchTerrain(t.id);
                    setTerrainOpen(false);
                  }}
                  className={`w-full text-right rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer ${
                    t.id === hud.terrain
                      ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}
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

      {/* Center Weapon Selector Bar + Toast */}
      <div className="relative z-30 flex flex-col items-center gap-2 my-auto pointer-events-none">
        {hud.toast && (
          <div
            key={hud.toast.id}
            className={`glass-hud rounded-xl px-4 py-2 text-sm font-bold ${
              hud.toast.tone === 'warning' ? 'text-amber-300' : 'text-emerald-300'
            }`}
          >
            {hud.toast.text}
          </div>
        )}
      </div>

      {/* Weapon Wheel Bar positioned cleanly above controls */}
      <div className="relative z-30 flex justify-center mb-2">
        <WeaponWheel selectedWeaponId={hud.selectedWeaponId} onSelectWeapon={onSelectWeapon} />
      </div>

      {/* Bottom Controls Row — Explicit dir="ltr": Joystick on left, Action Buttons on right */}
      <div className="relative z-30 flex items-end justify-between w-full pb-1" dir="ltr">
        {/* Virtual Joystick */}
        <div
          onPointerDown={handleJoyDown}
          onPointerMove={handleJoyMove}
          onPointerUp={handleJoyUp}
          onPointerCancel={handleJoyUp}
          className="pointer-events-auto touch-control relative w-30 h-30 sm:w-36 sm:h-36 rounded-full glass-hud flex items-center justify-center border border-slate-400/35"
          aria-label="عصا التحكم في الحركة"
        >
          <div
            className="w-14 h-14 rounded-full bg-gradient-to-br from-sky-400/80 to-blue-700/90 border-2 border-sky-200/80 shadow-[0_6px_18px_rgba(14,165,233,0.45)]"
            style={{ transform: `translate(${knobPos.x}px, ${knobPos.y}px)` }}
          />
        </div>

        {/* Action buttons: Zoom (if sniper), Enter Vehicle, Sprint, Fire */}
        <div className="pointer-events-auto flex items-end gap-2.5">
          {isSniper && (
            <button
              type="button"
              onClick={() => engine?.toggleSniperZoom()}
              className={`touch-control flex flex-col items-center justify-center w-14 h-14 sm:w-18 sm:h-18 rounded-2xl font-bold border transition cursor-pointer ${
                hud.sniperZoom
                  ? 'bg-sky-400 border-white text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.65)]'
                  : 'glass-hud text-sky-200 border-sky-400/40'
              }`}
            >
              <Search className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">تقريب</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => engine?.toggleVehicleMode()}
            className={`touch-control flex flex-col items-center justify-center w-15 h-15 sm:w-20 sm:h-20 rounded-2xl font-bold border transition cursor-pointer ${
              hud.nearVehicle
                ? 'bg-sky-500/85 border-sky-200 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.55)]'
                : 'glass-hud text-sky-200 border-sky-400/40'
            }`}
          >
            <CarFront className="w-6 h-6" />
            <span className="text-[11px] mt-0.5">ركوب</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              setSprintDown(true);
              if (engine) engine.input.onFoot.sprint = true;
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              setSprintDown(false);
              if (engine) engine.input.onFoot.sprint = false;
            }}
            onPointerCancel={() => {
              setSprintDown(false);
              if (engine) engine.input.onFoot.sprint = false;
            }}
            className={`touch-control w-15 h-15 sm:w-20 sm:h-20 rounded-2xl flex flex-col items-center justify-center font-bold border transition ${
              sprintDown
                ? 'bg-emerald-500/80 border-emerald-200 text-slate-950 scale-95'
                : 'glass-hud text-emerald-300 border-emerald-400/40'
            }`}
          >
            <Zap className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">جري</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              setShootDown(true);
              if (engine) {
                engine.input.onFoot.shoot = true;
                engine.triggerFire();
              }
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              setShootDown(false);
              if (engine) engine.input.onFoot.shoot = false;
            }}
            onPointerCancel={() => {
              setShootDown(false);
              if (engine) engine.input.onFoot.shoot = false;
            }}
            className={`touch-control w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center font-bold border-2 transition ${
              shootDown
                ? 'scale-95 bg-amber-400 border-yellow-100 text-slate-950 shadow-[0_0_28px_rgba(245,158,11,0.75)]'
                : 'bg-gradient-to-br from-amber-500/85 to-red-600/85 border-amber-300/80 text-white shadow-lg'
            }`}
          >
            <Crosshair className="w-7 h-7" />
            <span className="text-xs mt-0.5">إطلاق</span>
          </button>
        </div>
      </div>

      {/* Mission Result Overlay */}
      {hud.mission && (
        <MissionResultBanner mission={hud.mission} onRetry={onRetryMission} onNext={onNextMission} />
      )}
    </div>
  );
};

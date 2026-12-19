import React, { useEffect, useState } from 'react';
import { Crosshair, X } from 'lucide-react';
import { getWeaponSpec, loadSlicedWeaponIcons, WEAPON_SPECS } from '../game/weapons';
import type { WeaponId } from '../game/types';

interface WeaponWheelProps {
  selectedWeaponId: WeaponId;
  onSelectWeapon: (id: WeaponId) => void;
  compactTriggerOnly?: boolean;
}

export const WeaponWheel: React.FC<WeaponWheelProps> = ({
  selectedWeaponId,
  onSelectWeapon,
  compactTriggerOnly = false,
}) => {
  const [icons, setIcons] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void loadSlicedWeaponIcons().then((map) => {
      if (active) setIcons(map);
    });
    return () => {
      active = false;
    };
  }, []);

  const current = getWeaponSpec(selectedWeaponId);

  return (
    <>
      {/* Active Weapon Chip / Horizontal Quick Strip */}
      <div className="pointer-events-auto flex items-center gap-1.5" dir="rtl">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="glass-hud glass-btn touch-control flex items-center gap-2 rounded-2xl px-2.5 py-1.5 border border-amber-400/45 cursor-pointer"
          aria-label="فتح عجلة الأسلحة"
        >
          <div className="w-14 h-9 rounded-lg bg-slate-900/70 flex items-center justify-center overflow-hidden p-0.5 shrink-0">
            {icons[current.id] ? (
              <img
                src={icons[current.id]}
                alt={current.name}
                className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
                draggable={false}
              />
            ) : (
              <Crosshair className="w-5 h-5 text-amber-300" />
            )}
          </div>
          <div className="text-right leading-tight">
            <div className="text-[11px] font-extrabold text-white whitespace-nowrap">{current.shortName}</div>
            <div className="text-[9px] text-amber-300 font-semibold whitespace-nowrap">الأسلحة (Q)</div>
          </div>
        </button>

        {!compactTriggerOnly && (
          <div className="hidden md:flex items-center gap-1 glass-hud rounded-2xl p-1" dir="ltr">
            {WEAPON_SPECS.map((w, idx) => {
              const active = w.id === selectedWeaponId;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectWeapon(w.id)}
                  title={`${idx + 1}: ${w.name}`}
                  className={`touch-control relative w-12 h-9 rounded-xl p-1 flex items-center justify-center transition cursor-pointer ${
                    active
                      ? 'bg-amber-400/25 border border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                      : 'hover:bg-white/10 border border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <span className="font-num absolute top-0 left-1 text-[8px] font-bold text-slate-300">
                    {idx + 1}
                  </span>
                  {icons[w.id] ? (
                    <img
                      src={icons[w.id]}
                      alt={w.shortName}
                      className="w-full h-full object-contain"
                      draggable={false}
                    />
                  ) : (
                    <span className="text-[9px] font-bold text-white">{w.shortName}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Expandable Full Weapon Selection Wheel/Grid Overlay */}
      {open && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setOpen(false)}
          dir="rtl"
        >
          <div
            className="glass-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto custom-scroll rounded-3xl p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
                  <Crosshair className="w-5 h-5 text-amber-400" />
                  <span>ترسانة الأسلحة (8 أسلحة)</span>
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  اختر سلاحك فوراً أو اضغط الأرقام 1–8 من لوحة المفاتيح.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
                aria-label="إغلاق عجلة الأسلحة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {WEAPON_SPECS.map((w, idx) => {
                const active = w.id === selectedWeaponId;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      onSelectWeapon(w.id);
                      setOpen(false);
                    }}
                    className={`group rounded-2xl p-3 text-right transition border cursor-pointer flex flex-col justify-between ${
                      active
                        ? 'bg-amber-500/20 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.35)]'
                        : 'bg-slate-900/65 border-slate-700/60 hover:border-sky-400/60 hover:bg-slate-800/75'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-num text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-950/70 text-slate-300">
                        {idx + 1}
                      </span>
                      {active && (
                        <span className="text-[10px] font-bold text-amber-300">مجهّز</span>
                      )}
                    </div>

                    <div className="h-16 sm:h-20 w-full flex items-center justify-center rounded-xl bg-slate-950/45 p-1.5 mb-2">
                      {icons[w.id] ? (
                        <img
                          src={icons[w.id]}
                          alt={w.name}
                          className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105 drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
                          draggable={false}
                        />
                      ) : (
                        <Crosshair className="w-7 h-7 text-slate-500" />
                      )}
                    </div>

                    <div>
                      <div className="text-xs font-extrabold text-white truncate">{w.name}</div>
                      <p className="text-[10px] text-slate-300 mt-0.5 line-clamp-2 leading-snug">
                        {w.description}
                      </p>
                      <div className="mt-2 flex flex-col gap-1">
                        <StatMini label="قوة" val={w.stats.power} color="#f59e0b" />
                        <StatMini label="معدل" val={w.stats.rate} color="#38bdf8" />
                        <StatMini label="مدى" val={w.stats.range} color="#34d399" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const StatMini: React.FC<{ label: string; val: number; color: string }> = ({ label, val, color }) => (
  <div className="flex items-center gap-1.5 text-[9px]">
    <span className="w-7 text-slate-400 font-semibold">{label}</span>
    <div className="flex-1 h-1.5 rounded-full bg-slate-950/90 overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${val}%`, backgroundColor: color }} />
    </div>
  </div>
);

import React, { useState } from 'react';
import { Check, Play, SlidersHorizontal, User, Wrench, X } from 'lucide-react';
import {
  computeEffectiveVehicleStats,
  getUpgradeCost,
  getVehicleUpgrades,
  UPGRADE_META,
  VEHICLES,
} from '../game/storage';
import type { SaveData, UpgradeKey, VehicleCategory } from '../game/types';
import { ChromaKeyImage } from './ChromaKeyImage';

interface GarageModalProps {
  save: SaveData;
  onClose: () => void;
  onSelectVehicle: (vehicleId: string) => void;
  onDriveNow: (vehicleId: string) => void;
  onBuyUpgrade: (vehicleId: string, key: UpgradeKey) => void;
  onOpenUpgrade: () => void;
  onSwitchToCharacters: () => void;
}

const CATEGORY_TABS: { id: 'all' | VehicleCategory; label: string }[] = [
  { id: 'all', label: 'الكل (7)' },
  { id: 'car', label: 'سيارات رياضية' },
  { id: 'suv', label: 'دفع رباعي' },
  { id: 'moto', label: 'موتوسيكل' },
  { id: 'bicycle', label: 'دراجة هوائية' },
];

const CATEGORY_LABEL: Record<VehicleCategory, string> = {
  car: 'سيارة رياضية',
  suv: 'دفع رباعي SUV',
  moto: 'موتوسيكل سباق',
  bicycle: 'دراجة هوائية',
};

const StatBar: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <div className="flex items-center gap-2">
    <span className="text-[11px] text-slate-300 w-16 shrink-0">{label}</span>
    <div className="flex-1 h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{ width: `${value}%`, backgroundColor: color }}
      />
    </div>
    <span className="font-num text-[11px] font-semibold text-slate-200 w-7 text-left">{value}</span>
  </div>
);

export const GarageModal: React.FC<GarageModalProps> = ({
  save,
  onClose,
  onSelectVehicle,
  onDriveNow,
  onBuyUpgrade,
  onOpenUpgrade,
  onSwitchToCharacters,
}) => {
  const [filter, setFilter] = useState<'all' | VehicleCategory>('all');
  const activeId = save.selectedVehicleId;
  const activeUpgrades = getVehicleUpgrades(save, activeId);
  const filteredVehicles =
    filter === 'all' ? VEHICLES : VEHICLES.filter((v) => v.category === filter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-3 sm:p-5">
      <div className="glass-panel w-full max-w-5xl max-h-[92vh] overflow-y-auto custom-scroll rounded-3xl p-4 sm:p-6 text-right">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-400" />
              <span>معرض المركبات والترقيات</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              اختر أي مركبة من الـ 7 للقيادة فوراً · رصيدك:{' '}
              <span className="font-num font-bold text-emerald-300">${save.cash.toLocaleString()}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="rounded-xl px-3 py-2 text-xs font-extrabold bg-gradient-to-l from-amber-500/25 to-sky-500/25 border border-sky-400/65 hover:border-sky-300 text-sky-100 flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-sky-300" />
              <span>ترقية وتطوير 3D</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToCharacters}
              className="glass-btn px-3 py-2 rounded-xl text-xs font-bold text-sky-200 flex items-center gap-1.5 cursor-pointer"
            >
              <User className="w-4 h-4 text-sky-400" />
              <span>اختر سائقك</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
              aria-label="إغلاق المعرض"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Segmented Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 mb-5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-sky-500/25 border-sky-400/70 text-sky-200'
                  : 'bg-slate-900/55 border-slate-700/60 text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 7 Vehicles Showcase Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-6">
          {filteredVehicles.map((v) => {
            const selected = save.selectedVehicleId === v.id;
            return (
              <div
                key={v.id}
                onClick={() => onSelectVehicle(v.id)}
                className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 transition cursor-pointer ${
                  selected
                    ? 'bg-sky-500/16 border-sky-400/75 shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                    : 'bg-slate-900/60 border-slate-700/60 hover:border-slate-500'
                }`}
              >
                <div>
                  {/* Vehicle Studio Photo with Automatic Chroma-Key Background Removal */}
                  <div
                    className="relative h-36 sm:h-40 rounded-xl mb-3 flex items-center justify-center overflow-hidden"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 65%, rgba(56,189,248,0.18) 0%, rgba(15,23,42,0.55) 70%, rgba(6,11,22,0.85) 100%)',
                    }}
                  >
                    <ChromaKeyImage
                      src={v.imageUrl}
                      fallbackSrc={v.fallbackImageUrl}
                      alt={v.name}
                      tolerance={v.chromaTolerance ?? 38}
                      className="w-full h-full object-contain p-1.5 drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:scale-[1.04]"
                    />
                  </div>

                {/* Clean Metadata Row (No pills) */}
                  {(() => {
                    const vUp = getVehicleUpgrades(save, v.id);
                    const eff = computeEffectiveVehicleStats(v, vUp);
                    return (
                      <>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mb-1">
                          <span>{CATEGORY_LABEL[v.category]}</span>
                          <span className="font-num text-sky-300 font-semibold">{eff.maxSpeedKmh} كم/س</span>
                        </div>
                        <div className="text-sm font-extrabold text-white" dir="ltr">
                          <span className="block text-right">{v.name}</span>
                        </div>
                        <p className="text-xs text-slate-300/90 mt-1 leading-relaxed">{v.subtitle}</p>
                        {/* Real Physics Stat Bars */}
                        <div className="flex flex-col gap-1.5 py-2 mt-2 border-y border-slate-700/50">
                          <StatBar label="السرعة" value={eff.speed} color="#38bdf8" />
                          <StatBar label="التسارع" value={eff.accel} color="#f59e0b" />
                          <StatBar label="التحكم" value={eff.handling} color="#34d399" />
                          <StatBar label="النيترو" value={eff.nitro} color="#fb923c" />
                          <StatBar label="التحمل" value={v.stats.durability} color="#a78bfa" />
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectVehicle(v.id);
                    }}
                    className={`rounded-xl py-2 text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                      selected
                        ? 'bg-sky-500/25 border border-sky-400/60 text-sky-200'
                        : 'glass-btn text-slate-200'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{selected ? 'مختارة' : 'اختيار'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDriveNow(v.id);
                    }}
                    className="rounded-xl py-2 text-xs font-extrabold bg-gradient-to-l from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>قيادة مباشرة</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Upgrades for Selected Vehicle */}
        <div className="border-t border-slate-700/60 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="text-sm font-bold text-white">
              ترقيات المركبة المختارة حالياً
            </div>
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="glass-btn px-3 py-1.5 rounded-xl text-xs font-bold text-sky-200 flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
              <span>فتح ورشة التطوير والتلوين 3D</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {UPGRADE_META.map((u) => {
              const lvl = activeUpgrades[u.key];
              const isMax = lvl >= 5;
              const cost = getUpgradeCost(u.key, lvl);
              const canBuy = !isMax && save.cash >= cost;

              return (
                <div
                  key={u.key}
                  className="rounded-2xl bg-slate-900/60 border border-slate-700/60 p-3.5 flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">{u.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{u.desc}</div>
                    </div>
                    <span className="font-num text-xs font-bold text-sky-300">{lvl}/5</span>
                  </div>

                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1.5 flex-1 rounded-full ${
                          step < lvl ? 'bg-sky-400' : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onBuyUpgrade(activeId, u.key)}
                    disabled={!canBuy}
                    className={`w-full rounded-xl py-2 text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isMax
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'glass-btn text-amber-200'
                    }`}
                  >
                    {isMax ? 'المستوى الأقصى' : `ترقية · $${cost.toLocaleString()}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

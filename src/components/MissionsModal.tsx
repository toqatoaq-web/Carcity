import React from 'react';
import { CheckCircle2, Flag, Play, X } from 'lucide-react';
import { MISSIONS } from '../game/missions';
import { TERRAINS } from '../game/storage';
import type { SaveData } from '../game/types';

interface MissionsModalProps {
  save: SaveData;
  onClose: () => void;
  onStartMission: (missionId: string) => void;
  onStartFreeRoam: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  save,
  onClose,
  onStartMission,
  onStartFreeRoam,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="glass-panel w-full max-w-xl max-h-[90vh] overflow-y-auto custom-scroll rounded-3xl p-5 sm:p-6 text-right">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Flag className="w-5 h-5 text-emerald-400" />
              <span>المهام والتحديات</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              أكملت {save.completedMissions.length} من {MISSIONS.length} مهام
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
            aria-label="إغلاق المهام"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3 mb-5">
          {MISSIONS.map((m) => {
            const done = save.completedMissions.includes(m.id);
            const terrain = TERRAINS[m.terrain];
            return (
              <div
                key={m.id}
                className="rounded-2xl bg-slate-900/60 border border-slate-700/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{m.title}</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{m.description}</p>
                  <div className="flex items-center flex-wrap gap-2 text-[11px] text-slate-400 mt-2">
                    <span>{terrain.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{m.mode === 'on_foot' ? 'وضع المشي' : 'قيادة'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-num">{m.timeLimitSec}ث</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-num text-emerald-300 font-bold">
                      مكافأة ${m.rewardCash.toLocaleString()}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartMission(m.id)}
                  className="glass-btn shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold text-sky-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-sky-300 text-sky-300" />
                  <span>{done ? 'إعادة' : 'ابدأ'}</span>
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onStartFreeRoam}
          className="w-full rounded-xl py-3 text-sm font-bold bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 cursor-pointer"
        >
          متابعة التجول الحر بدون مهمة
        </button>
      </div>
    </div>
  );
};

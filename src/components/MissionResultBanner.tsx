import React from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, TriangleAlert } from 'lucide-react';
import type { MissionProgressSnapshot } from '../game/types';

interface MissionResultBannerProps {
  mission: MissionProgressSnapshot;
  onRetry: () => void;
  onNext: () => void;
}

export const MissionResultBanner: React.FC<MissionResultBannerProps> = ({
  mission,
  onRetry,
  onNext,
}) => {
  if (!mission.completed && !mission.failed) return null;

  const won = mission.completed;

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4" dir="rtl">
      <div
        className={`glass-panel w-full max-w-sm rounded-3xl p-6 text-center border-2 ${
          won ? 'border-emerald-400/70' : 'border-red-400/70'
        }`}
      >
        <div className="flex justify-center mb-3">
          {won ? (
            <CheckCircle2 className="w-12 h-12 text-emerald-400 drop-shadow-[0_0_18px_rgba(52,211,153,0.65)]" />
          ) : (
            <TriangleAlert className="w-12 h-12 text-red-400 drop-shadow-[0_0_18px_rgba(248,113,113,0.65)]" />
          )}
        </div>

        <h3 className={`text-xl font-extrabold ${won ? 'text-emerald-300' : 'text-red-300'}`}>
          {won ? 'تمت المهمة بنجاح!' : 'فشلت المهمة'}
        </h3>
        <p className="text-sm font-bold text-white mt-1">{mission.title}</p>
        <p className="text-xs text-slate-300 mt-1.5">
          {won
            ? `مكافأتك: +$${mission.rewardCash.toLocaleString()} لتطوير مركباتك.`
            : mission.failReason ?? 'انتهى الوقت قبل إتمام الهدف.'}
        </p>

        <div className="flex items-center gap-2.5 mt-5">
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 glass-btn touch-control rounded-xl py-3 px-3 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة المهمة</span>
          </button>

          {won && (
            <button
              type="button"
              onClick={onNext}
              className="flex-1 touch-control rounded-xl py-3 px-3 text-xs sm:text-sm font-extrabold bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(16,185,129,0.45)] cursor-pointer"
            >
              <span>المهمة التالية</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

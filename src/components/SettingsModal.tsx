import React from 'react';
import {
  CircleDot,
  Compass,
  MoveHorizontal,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { GyroPermissionStatus } from '../game/controls/gyro';
import type { ControlMode, SaveData } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  save: SaveData;
  gyroStatus: GyroPermissionStatus;
  gyroMessage: string | null;
  onClose: () => void;
  onSelectControlMode: (mode: ControlMode) => void;
  onRequestGyroPermission: () => void;
  onCalibrateGyro: () => void;
  onUpdateSave: (patch: Partial<SaveData>) => void;
  onResetProgress: () => void;
}

const MODES: {
  id: ControlMode;
  title: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'arrows',
    title: 'أسهم + دواسة بنزين (نمط Asphalt)',
    desc: 'أزرار يمين ويسار على اليسار، ودواسة بنزين معدنية وفرامل ونيترو على اليمين.',
    icon: MoveHorizontal,
  },
  {
    id: 'gyro',
    title: 'تحريك الهاتف + فرامل (Gyroscope)',
    desc: 'إمالة الهاتف للتوجيه مع زر معايرة الصفر وخيار التسارع التلقائي.',
    icon: Compass,
  },
  {
    id: 'wheel',
    title: 'دركسيون دائري + دواسة بنزين',
    desc: 'عجلة قيادة واقعية تدور باللمس وترتد تلقائياً للمنتصف عند رفع الإصبع.',
    icon: CircleDot,
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  save,
  gyroStatus,
  gyroMessage,
  onClose,
  onSelectControlMode,
  onRequestGyroPermission,
  onCalibrateGyro,
  onUpdateSave,
  onResetProgress,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="glass-panel w-full max-w-xl max-h-[90vh] overflow-y-auto custom-scroll rounded-3xl p-5 sm:p-6 text-right">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-white">الإعدادات وأنظمة التحكم</h2>
            <p className="text-xs text-slate-400 mt-0.5">يُحفظ كل تعديل تلقائياً داخل جهازك</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
            aria-label="إغلاق الإعدادات"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Name Input (>=16px guaranteed) */}
        <div className="mb-5">
          <label htmlFor="player-name" className="block text-xs font-bold text-slate-300 mb-1.5">
            اسم السائق
          </label>
          <input
            id="player-name"
            type="text"
            maxLength={24}
            value={save.playerName}
            onChange={(e) => onUpdateSave({ playerName: e.target.value })}
            className="w-full text-base rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-sky-400 focus:outline-none px-3.5 py-2.5 text-white"
            placeholder="اكتب اسمك هنا"
          />
        </div>

        {/* 3 Control Modes */}
        <div className="mb-5">
          <div className="text-xs font-bold text-slate-300 mb-2">نظام التحكم بالمركبة</div>
          <div className="flex flex-col gap-2">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = save.controlMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectControlMode(m.id)}
                  className={`w-full text-right rounded-2xl p-3.5 border transition cursor-pointer flex items-start gap-3 ${
                    active
                      ? 'bg-sky-500/20 border-sky-400/70 shadow-[0_0_20px_rgba(56,189,248,0.18)]'
                      : 'bg-slate-900/55 border-slate-700/60 hover:border-slate-500'
                  }`}
                >
                  <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${active ? 'text-sky-300' : 'text-slate-400'}`} />
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-bold ${active ? 'text-white' : 'text-slate-200'}`}>
                      {m.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{m.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gyroscope Settings */}
        <div className="mb-5 rounded-2xl bg-slate-900/60 border border-slate-700/60 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-sm font-bold text-white flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-sky-400" />
              <span>إعدادات الجيروسكوب (iOS 16+ / Android)</span>
            </div>
            <span className="text-xs text-slate-300 font-semibold">
              الحالة: {gyroStatus === 'granted' ? 'مفعّل' : gyroStatus === 'denied' ? 'مرفوض' : gyroStatus === 'unsupported' ? 'غير مدعوم' : 'جاهز للطلب'}
            </span>
          </div>

          {gyroMessage && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3 py-2 text-xs text-amber-200 leading-relaxed">
              {gyroMessage}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRequestGyroPermission}
              className="glass-btn rounded-xl px-3.5 py-2 text-xs font-bold text-sky-200 flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span>تفعيل وطلب إذن الحساس</span>
            </button>
            <button
              type="button"
              onClick={onCalibrateGyro}
              className="glass-btn rounded-xl px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              معايرة زاوية الصفر
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <label htmlFor="gyro-sens" className="text-xs font-semibold text-slate-300 whitespace-nowrap">
              حساسية الإمالة: <span className="font-num text-sky-300">{save.gyroSensitivity.toFixed(1)}x</span>
            </label>
            <input
              id="gyro-sens"
              type="range"
              min={0.6}
              max={2.0}
              step={0.1}
              value={save.gyroSensitivity}
              onChange={(e) => onUpdateSave({ gyroSensitivity: Number(e.target.value) })}
              className="w-40 accent-sky-400"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-slate-300">تسارع تلقائي في وضع الجيروسكوب</span>
            <button
              type="button"
              onClick={() => onUpdateSave({ gyroAutoAccel: !save.gyroAutoAccel })}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                save.gyroAutoAccel
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              {save.gyroAutoAccel ? 'مفعّل' : 'متوقف (دواسة يدوية)'}
            </button>
          </div>
        </div>

        {/* Audio & PWA */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button
            type="button"
            onClick={() => onUpdateSave({ audioEnabled: !save.audioEnabled })}
            className="glass-btn rounded-xl px-4 py-2.5 text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
          >
            {save.audioEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>المؤثرات الصوتية: تشغيل</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span>المؤثرات الصوتية: كتم</span>
              </>
            )}
          </button>

          <PWAInstallButton compact />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-700/60">
          <button
            type="button"
            onClick={onResetProgress}
            className="rounded-xl px-3.5 py-2 text-xs font-bold text-red-300 hover:bg-red-500/15 border border-red-400/30 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط التقدم</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-6 py-2.5 text-sm font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer"
          >
            حفظ وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

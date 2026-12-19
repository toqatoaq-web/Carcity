import React, { useEffect, useState } from 'react';
import { Check, Play, User, X } from 'lucide-react';
import { CHARACTER_SPECS, loadSlicedCharacterPortraits } from '../game/characters';
import type { SaveData } from '../game/types';

interface CharacterModalProps {
  save: SaveData;
  onClose: () => void;
  onSelectCharacter: (characterId: string) => void;
  onPlayNow: (characterId: string) => void;
}

export const CharacterModal: React.FC<CharacterModalProps> = ({
  save,
  onClose,
  onSelectCharacter,
  onPlayNow,
}) => {
  const [portraits, setPortraits] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void loadSlicedCharacterPortraits().then((map) => {
      if (!active) return;
      setPortraits(map);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-3 sm:p-5">
      <div className="glass-panel w-full max-w-5xl max-h-[92vh] overflow-y-auto custom-scroll rounded-3xl p-4 sm:p-6 text-right">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-sky-400" />
              <span>اختر سائقك</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              8 شخصيات ثلاثية الأبعاد — تظهر أثناء المشي الحر وفوق الموتوسيكل والدراجة الهوائية
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-btn p-2 rounded-xl text-slate-200 cursor-pointer"
            aria-label="إغلاق اختيار السائق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2 x 4 Character Grid matching exact sheet order */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {CHARACTER_SPECS.map((c, idx) => {
            const selected = save.selectedCharacterId === c.id;
            const portraitUrl = portraits[c.id];
            return (
              <div
                key={c.id}
                onClick={() => onSelectCharacter(c.id)}
                className={`rounded-2xl p-3 border flex flex-col justify-between gap-2.5 transition cursor-pointer ${
                  selected
                    ? 'bg-sky-500/18 border-sky-400/80 shadow-[0_0_24px_rgba(56,189,248,0.22)]'
                    : 'bg-slate-900/60 border-slate-700/60 hover:border-slate-500'
                }`}
              >
                <div>
                  {/* Sliced Chroma-Keyed Character Portrait */}
                  <div
                    className="relative h-44 sm:h-48 rounded-xl mb-2.5 flex items-end justify-center overflow-hidden"
                    style={{
                      background: `radial-gradient(ellipse at 50% 78%, ${c.palette.topAccent}30 0%, rgba(15,23,42,0.58) 65%, rgba(6,11,22,0.9) 100%)`,
                    }}
                  >
                    {portraitUrl ? (
                      <img
                        src={portraitUrl}
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-contain object-bottom p-1 drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                        <User className="w-10 h-10 opacity-50" />
                        <span className="text-[11px]">{loading ? 'جاري تجهيز الصورة...' : c.name}</span>
                      </div>
                    )}
                  </div>

                  {/* Clean Metadata Row */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                    <span className="font-num">#{idx + 1}</span>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/25"
                      style={{ backgroundColor: c.palette.topAccent }}
                    />
                  </div>
                  <div className="text-sm font-extrabold text-white truncate">{c.name}</div>
                  <p className="text-[11px] text-slate-300/90 mt-0.5 leading-snug line-clamp-2">
                    {c.role}
                  </p>
                </div>

                {/* Clear Selection Buttons */}
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCharacter(c.id);
                    }}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                      selected
                        ? 'bg-sky-500/30 border border-sky-400/70 text-sky-200'
                        : 'glass-btn text-slate-200'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{selected ? 'مختار' : 'اختيار'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayNow(c.id);
                    }}
                    className="rounded-xl px-3 py-2 text-xs font-extrabold bg-gradient-to-l from-sky-500 to-blue-600 text-slate-950 flex items-center justify-center cursor-pointer"
                    title="ابدأ اللعب بهذه الشخصية"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer confirm */}
        <div className="flex justify-end gap-2 pt-3 border-t border-slate-700/60">
          <button
            type="button"
            onClick={() => onPlayNow(save.selectedCharacterId)}
            className="rounded-xl px-6 py-2.5 text-sm font-extrabold bg-gradient-to-l from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>انطلق بالسائق المختار</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { CloudRain, Moon, Sun, Sunset } from 'lucide-react';
import { loadWeatherPreviewUrl, WEATHER_LIST, type WeatherConfig } from '../game/weather';
import type { WeatherType } from '../game/types';

interface WeatherPickerProps {
  selected: WeatherType;
  onSelect: (weather: WeatherType) => void;
  compact?: boolean;
}

const WEATHER_ICON: Record<WeatherType, React.FC<{ className?: string }>> = {
  day: Sun,
  sunset: Sunset,
  night: Moon,
  stormy: CloudRain,
};

const WEATHER_ACCENT: Record<WeatherType, string> = {
  day: 'text-sky-300',
  sunset: 'text-amber-300',
  night: 'text-indigo-300',
  stormy: 'text-slate-300',
};

const WeatherThumb: React.FC<{ cfg: WeatherConfig }> = ({ cfg }) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void loadWeatherPreviewUrl(cfg.id).then((res) => {
      if (alive && res) setUrl(res);
    });
    return () => {
      alive = false;
    };
  }, [cfg.id]);

  if (url) {
    return (
      <img
        src={url}
        alt={cfg.name}
        draggable={false}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      className="w-full h-full"
      style={{
        background: `linear-gradient(180deg, ${cfg.skyTop} 0%, ${cfg.skyMid} 52%, ${cfg.skyHorizon} 100%)`,
      }}
    />
  );
};

export const WeatherPicker: React.FC<WeatherPickerProps> = ({
  selected,
  onSelect,
  compact = false,
}) => {
  return (
    <div className={compact ? 'grid grid-cols-2 gap-1.5' : 'grid grid-cols-2 sm:grid-cols-4 gap-1.5'}>
      {WEATHER_LIST.map((w) => {
        const Icon = WEATHER_ICON[w.id];
        const active = w.id === selected;
        return (
          <button
            key={w.id}
            type="button"
            onClick={() => onSelect(w.id)}
            title={w.description}
            className={`group relative overflow-hidden rounded-xl border text-right transition cursor-pointer ${
              compact ? 'h-14' : 'h-14 sm:h-16'
            } ${
              active
                ? 'border-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.4)] ring-1 ring-sky-300/60'
                : 'border-slate-700/70 hover:border-slate-400/80'
            }`}
          >
            <WeatherThumb cfg={w} />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
            <div className="absolute inset-x-1.5 bottom-1 flex items-center justify-between gap-1">
              <span className="text-[11px] font-extrabold text-white truncate drop-shadow">
                {w.shortName}
              </span>
              <Icon className={`w-3.5 h-3.5 shrink-0 ${WEATHER_ACCENT[w.id]}`} />
            </div>
          </button>
        );
      })}
    </div>
  );
};

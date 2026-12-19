import React, { useEffect, useState } from 'react';

export const ClockDisplay: React.FC = () => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours24 = now.getHours();
  const hours12 = hours24 % 12 || 12;
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const period = hours24 >= 12 ? 'م' : 'ص';

  const formattedDate = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  return (
    <div className="text-right">
      <div className="flex items-baseline gap-1.5 justify-start" dir="ltr">
        <span className="font-num text-xl sm:text-2xl font-bold tracking-wider text-white">
          {String(hours12).padStart(2, '0')}:{minutes}
        </span>
        <span className="font-num text-xs font-semibold text-slate-400">:{seconds}</span>
        <span className="text-xs font-bold text-sky-400 ml-1">{period}</span>
      </div>
      <div className="text-xs text-slate-300/90 mt-0.5 whitespace-nowrap">{formattedDate}</div>
    </div>
  );
};

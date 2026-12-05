'use client';

import { useEffect, useState } from 'react';
import type { Temporal as TemporalTypes } from 'temporal-polyfill';

export const BLACK_FRIDAY_END = '2026-12-06T23:59:00-06:00[America/Guatemala]';
const number = new Intl.NumberFormat('es-GT', { minimumIntegerDigits: 2, useGrouping: false });
type Remaining = { days: number; hours: number; minutes: number; seconds: number; expired: boolean };

export function getBlackFridayRemaining(temporal: typeof TemporalTypes, now = temporal.Now.zonedDateTimeISO('America/Guatemala')): Remaining {
  const end = temporal.ZonedDateTime.from(BLACK_FRIDAY_END, { disambiguation: 'reject' });
  if (temporal.ZonedDateTime.compare(now, end) >= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const duration = now.withTimeZone('America/Guatemala').until(end, { largestUnit: 'days', smallestUnit: 'seconds', roundingMode: 'ceil' });
  return { days: duration.days, hours: duration.hours, minutes: duration.minutes, seconds: duration.seconds, expired: false };
}

export default function BlackFridayCountdown() {
  const [remaining, setRemaining] = useState<Remaining | null>(null);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    async function start() {
      const native = (globalThis as typeof globalThis & { Temporal?: typeof TemporalTypes }).Temporal;
      const temporal = native || (await import('temporal-polyfill')).Temporal;
      if (!active) return;
      const update = () => {
        const next = getBlackFridayRemaining(temporal);
        setRemaining(next);
        if (next.expired && timer) clearInterval(timer);
      };
      update();
      timer = setInterval(update, 1000);
    }
    void start();
    return () => { active = false; if (timer) clearInterval(timer); };
  }, []);

  return (
    <div className="black-friday-countdown" role="timer" aria-live="off" aria-label={remaining?.expired ? 'Black Friday finalizado' : 'Tiempo restante para Black Friday. Termina el domingo 6 de diciembre a las 11:59 p. m., hora de Guatemala.'}>
      <span className="black-friday-countdown-label">{remaining?.expired ? 'BLACK FRIDAY FINALIZADO' : 'TERMINA EN'}</span>
      {!remaining?.expired && <span className="black-friday-countdown-units">
        {(['days', 'hours', 'minutes', 'seconds'] as const).map((unit, index) => (
          <span className="black-friday-countdown-unit" key={unit}>
            <strong>{remaining ? number.format(remaining[unit]) : '––'}</strong>
            <span>{['DÍAS', 'HRS', 'MIN', 'SEG'][index]}</span>
          </span>
        ))}
      </span>}
    </div>
  );
}

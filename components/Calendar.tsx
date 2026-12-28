'use client';

import { useMemo, useState } from 'react';
import { addDays, weekday } from '@/lib/time';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function monthLabel(year: number, month: number) {
  return new Date(Date.UTC(year, month, 1, 12)).toLocaleDateString('pt-BR', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  });
}

const pad = (n: number) => String(n).padStart(2, '0');

export function Calendar({
  value,
  onChange,
  minDate,
  maxDate,
}: {
  value: string | null;
  onChange: (iso: string) => void;
  minDate: string;
  maxDate: string;
}) {
  const initial = value ?? minDate;
  const [view, setView] = useState(() => ({
    year: Number(initial.slice(0, 4)),
    month: Number(initial.slice(5, 7)) - 1,
  }));

  const days = useMemo(() => {
    const first = `${view.year}-${pad(view.month + 1)}-01`;
    const total = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
    const cells: (string | null)[] = Array(weekday(first)).fill(null);
    for (let i = 0; i < total; i++) cells.push(addDays(first, i));
    return cells;
  }, [view]);

  const monthKey = (y: number, m: number) => `${y}-${pad(m + 1)}`;
  const canPrev = monthKey(view.year, view.month) > minDate.slice(0, 7);
  const canNext = monthKey(view.year, view.month) < maxDate.slice(0, 7);

  const shift = (delta: number) =>
    setView((v) => {
      const m = v.month + delta;
      return { year: v.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 };
    });

  return (
    <div className="select-none">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={!canPrev}
          className="grid h-10 w-10 place-items-center rounded-full text-wine-700 transition hover:bg-beige-100 disabled:opacity-25"
          aria-label="Mês anterior"
        >
          ‹
        </button>
        <p className="font-serif text-xl text-wine-800 first-letter:uppercase">{monthLabel(view.year, view.month)}</p>
        <button
          type="button"
          onClick={() => shift(1)}
          disabled={!canNext}
          className="grid h-10 w-10 place-items-center rounded-full text-wine-700 transition hover:bg-beige-100 disabled:opacity-25"
          aria-label="Próximo mês"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-2 text-[11px] font-medium uppercase tracking-widest text-ink/40">
            {d}
          </span>
        ))}
        {days.map((iso, i) => {
          if (!iso) return <span key={`b${i}`} />;
          const disabled = iso < minDate || iso > maxDate;
          const selected = iso === value;
          const isToday = iso === minDate;
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onChange(iso)}
              aria-pressed={selected}
              aria-label={iso}
              className={`relative mx-auto grid aspect-square w-full max-w-[44px] place-items-center rounded-full text-sm transition ${
                selected
                  ? 'bg-wine-700 text-cream-50 shadow-lift'
                  : disabled
                    ? 'cursor-not-allowed text-ink/20'
                    : 'text-ink hover:bg-beige-200'
              }`}
            >
              {Number(iso.slice(8))}
              {isToday && !selected && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-gold-500" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

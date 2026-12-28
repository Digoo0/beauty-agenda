'use client';

import { addDays, formatDateLong, nowInStudio } from '@/lib/time';

export function DayPicker({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const today = nowInStudio().dateISO;
  const rel = value === today ? 'Hoje' : value === addDays(today, 1) ? 'Amanhã' : value === addDays(today, -1) ? 'Ontem' : '';

  return (
    <div className="card flex items-center justify-between gap-2 p-2">
      <button
        onClick={() => onChange(addDays(value, -1))}
        className="grid h-11 w-11 place-items-center rounded-full text-xl text-wine-700 hover:bg-beige-100"
        aria-label="Dia anterior"
      >
        ‹
      </button>
      <label className="relative flex-1 cursor-pointer text-center">
        <span className="block text-[11px] uppercase tracking-[0.2em] text-gold-600">{rel || 'Data'}</span>
        <span className="block font-serif text-xl text-wine-800 first-letter:uppercase">{formatDateLong(value)}</span>
        <input
          type="date"
          value={value}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label="Escolher data"
        />
      </label>
      {value !== today && (
        <button onClick={() => onChange(today)} className="btn-ghost btn-sm hidden sm:inline-flex">
          Hoje
        </button>
      )}
      <button
        onClick={() => onChange(addDays(value, 1))}
        className="grid h-11 w-11 place-items-center rounded-full text-xl text-wine-700 hover:bg-beige-100"
        aria-label="Próximo dia"
      >
        ›
      </button>
    </div>
  );
}

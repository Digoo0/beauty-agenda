'use client';

import { groupByPeriod } from '@/lib/schedule';

export function TimeSlots({
  slots,
  value,
  onChange,
}: {
  slots: string[];
  value: string | null;
  onChange: (t: string) => void;
}) {
  return (
    <div className="space-y-5">
      {groupByPeriod(slots).map((g) => (
        <div key={g.label}>
          <p className="label">{g.label}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {g.slots.map((t) => {
              const selected = t === value;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onChange(t)}
                  aria-pressed={selected}
                  className={`rounded-xl border py-2.5 text-sm tabular-nums transition ${
                    selected
                      ? 'border-wine-700 bg-wine-700 text-cream-50 shadow-lift'
                      : 'border-beige-300 bg-white/60 text-ink hover:border-gold-500 hover:bg-cream-50'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

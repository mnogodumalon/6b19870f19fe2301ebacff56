// block-brief: 923c7bc3997c
import { useMemo, useState } from 'react';
import type { DisplayBlockContract } from '@/lib/journey/usePublicEntry';
import { Button } from '@/components/ui/button';
import { IconChevronLeft, IconChevronRight, IconLock } from '@tabler/icons-react';

const FIRST_HOUR = 6;
const LAST_HOUR = 24;
const HOUR_PX = 32;
const DAY_MS = 24 * 60 * 60 * 1000;

function parse(value: string | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value.includes(' ') && !value.includes('T') ? value.replace(' ', 'T') : value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function startOfWeek(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const shift = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - shift);
  return x;
}

const pad = (n: number) => String(n).padStart(2, '0');
const hm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const dm = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

export default function RaumBuchenBelegungsplan({ lists }: DisplayBlockContract) {
  const [weekStart, setWeekStart] = useState<Date>(() => startOfWeek(new Date()));

  const records = useMemo(
    () =>
      Object.values(lists)
        .flat()
        .map((r) => ({ id: r.id, start: parse(r.values.beginn), end: parse(r.values.ende) })),
    [lists],
  );

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });
  const weekEnd = new Date(weekStart.getTime() + 7 * DAY_MS);

  const inWeek = records.filter((r) => r.start && r.end && r.start < weekEnd && r.end > weekStart);
  const others = records.filter((r) => !inWeek.includes(r));

  const shift = (weeks: number) =>
    setWeekStart((w) => {
      const n = new Date(w);
      n.setDate(n.getDate() + weeks * 7);
      return n;
    });

  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => FIRST_HOUR + i);
  const gridHeight = hours.length * HOUR_PX;

  return (
    <section className="space-y-3" aria-label="Belegungsplan">
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px] min-w-[44px]"
          onClick={() => shift(-1)}
          aria-label="Vorherige Woche"
        >
          <IconChevronLeft size={20} />
        </Button>
        <div className="text-center text-sm font-medium">
          {dm(days[0])} – {dm(days[6])} {days[6].getFullYear()}
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px] min-w-[44px]"
          onClick={() => shift(1)}
          aria-label="Nächste Woche"
        >
          <IconChevronRight size={20} />
        </Button>
      </div>
      <div className="flex justify-center">
        <Button
          type="button"
          variant="ghost"
          className="min-h-[44px]"
          onClick={() => setWeekStart(startOfWeek(new Date()))}
        >
          Aktuelle Woche
        </Button>
      </div>

      <div className="overflow-x-auto rounded-md border border-border">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-[3rem_repeat(7,minmax(0,1fr))] border-b border-border bg-muted text-xs">
            <div />
            {days.map((d, i) => (
              <div key={i} className="p-1 text-center font-medium">
                {WEEKDAYS[i]} {dm(d)}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[3rem_repeat(7,minmax(0,1fr))]">
            <div className="relative text-xs text-muted-foreground" style={{ height: gridHeight }}>
              {hours.map((h) => (
                <div key={h} className="absolute right-1 -translate-y-1/2" style={{ top: (h - FIRST_HOUR) * HOUR_PX + 8 }}>
                  {pad(h % 24)}:00
                </div>
              ))}
            </div>
            {days.map((day, di) => {
              const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
              const dayEnd = new Date(dayStart.getTime() + DAY_MS);
              const gridStart = new Date(dayStart.getTime() + FIRST_HOUR * 3600000);
              return (
                <div
                  key={di}
                  className="relative border-l border-border"
                  style={{
                    height: gridHeight,
                    backgroundImage: 'linear-gradient(to bottom, transparent calc(100% - 1px), hsl(var(--border)) 0)',
                    backgroundSize: `100% ${HOUR_PX}px`,
                  }}
                >
                  {inWeek
                    .filter((r) => {
                      const s = r.start as Date;
                      const first = s < weekStart ? weekStart : s;
                      return first >= dayStart && first < dayEnd;
                    })
                    .map((r) => {
                      const s = r.start as Date;
                      const e = r.end as Date;
                      const from = Math.max(s.getTime(), gridStart.getTime());
                      const to = Math.min(e.getTime(), dayEnd.getTime());
                      const top = ((from - gridStart.getTime()) / 3600000) * HOUR_PX;
                      const height = Math.max(((to - from) / 3600000) * HOUR_PX, 4);
                      return (
                        <div
                          key={r.id}
                          data-block-value={JSON.stringify(r.id)}
                          className="absolute inset-x-0.5 flex items-start justify-center overflow-hidden rounded-sm border border-dashed border-muted-foreground bg-muted text-muted-foreground"
                          style={{ top, height }}
                          title={`Belegt ${hm(s)}–${hm(e)}`}
                        >
                          <span className="flex items-center gap-0.5 text-[10px] leading-4">
                            <IconLock size={10} aria-hidden />
                            Belegt
                          </span>
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">Graue Balken mit Schloss sind belegt. Alles andere ist frei.</p>

      {others.length > 0 && (
        <div className="space-y-1">
          <h4 className="text-sm font-medium">Weitere belegte Zeiten</h4>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {others.map((r) => (
              <li key={r.id} data-block-value={JSON.stringify(r.id)} className="rounded-sm border border-border bg-muted px-2 py-1">
                Belegt:{' '}
                {r.start && r.end
                  ? `${dm(r.start)}${r.start.getFullYear()} ${hm(r.start)} – ${dm(r.end)}${r.end.getFullYear()} ${hm(r.end)}`
                  : 'Zeit unbekannt'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

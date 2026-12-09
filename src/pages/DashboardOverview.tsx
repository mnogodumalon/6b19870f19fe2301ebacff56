import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { IconPlus, IconCash, IconCalendarEvent, IconCalendarOff } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { EnrichedBuchungen } from '@/types/enriched';
import { extractRecordId } from '@/services/livingAppsService';
import { formatDate, formatCurrency, lookupKey } from '@/lib/formatters';
import { appLabel, dateFnsLocale, tx } from '@/i18n';
import { useClock, gruss, namen } from '@/lib/polish';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { ResourceTimeline, type ResourceEvent, type ResourceGroup } from '@/components/widgets/ResourceTimeline';

const MINUTE_FMT = "yyyy-MM-dd'T'HH:mm";

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { raeume } = data;
  const clock = useClock();
  const nowKey = format(clock, MINUTE_FMT);
  const [list, setList] = useState<'offen' | 'abgesagt'>('offen');

  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'buchungen') return undefined;
      const r = top.record;
      if (lookupKey(r.fields.buchungsstatus) === 'abgesagt') return undefined;
      const pay = lookupKey(r.fields.zahlstatus) !== 'bezahlt'
        ? flowActionFor('buchungen', 'zahlstatus', r.record_id, 'bezahlt') : null;
      if (pay) return { label: tx('Zahlung verbuchen'), onClick: pay };
      const cancel = (r.fields.beginn ?? '') >= nowKey
        ? flowActionFor('buchungen', 'buchungsstatus', r.record_id, 'abgesagt') : null;
      return cancel ? { label: tx('Buchung absagen'), onClick: cancel } : undefined;
    },
  });
  const all: EnrichedBuchungen[] = crud.enriched.buchungen;

  const active = useMemo(() => all.filter(b => lookupKey(b.fields.buchungsstatus) !== 'abgesagt'), [all]);
  const cancelled = useMemo(
    () => all.filter(b => lookupKey(b.fields.buchungsstatus) === 'abgesagt')
      .sort((a, b) => (b.fields.beginn ?? '').localeCompare(a.fields.beginn ?? '')),
    [all],
  );
  const unpaid = useMemo(
    () => active.filter(b => lookupKey(b.fields.zahlstatus) !== 'bezahlt')
      .sort((a, b) => (a.fields.beginn ?? '').localeCompare(b.fields.beginn ?? '')),
    [active],
  );
  const upcoming = useMemo(
    () => active.filter(b => (b.fields.ende ?? b.fields.beginn ?? '') >= nowKey)
      .sort((a, b) => (a.fields.beginn ?? '').localeCompare(b.fields.beginn ?? '')),
    [active, nowKey],
  );
  const unpaidSum = unpaid.reduce((s, b) => s + (b.fields.mietpreis ?? 0), 0);

  const who = (b: EnrichedBuchungen) =>
    b.fields.verein || [b.fields.vorname, b.fields.nachname].filter(Boolean).join(' ') || tx('Buchung');
  const when = (b: EnrichedBuchungen) => {
    if (!b.fields.beginn) return '';
    const s = new Date(b.fields.beginn);
    const e = b.fields.ende ? format(new Date(b.fields.ende), 'HH:mm') : '';
    return `${format(s, 'EEE dd.MM. HH:mm', { locale: dateFnsLocale() })}${e ? `–${e}` : ''}`;
  };

  const groups = useMemo<ResourceGroup[]>(
    () => raeume.map(r => ({ key: r.record_id, label: r.fields.bezeichnung ?? r.record_id })),
    [raeume],
  );
  const events = useMemo<ResourceEvent[]>(
    () => active.filter(b => b.fields.beginn).map(b => ({
      id: `buchung:${b.record_id}`,
      start: b.fields.beginn!,
      end: b.fields.ende,
      title: who(b),
      subtitle: b.raumName,
      tone: lookupKey(b.fields.zahlstatus) === 'bezahlt' ? 'primary' : 'warning',
      group: extractRecordId(b.fields.raum) ?? '',
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active],
  );

  const open = (id: string) => {
    const r = all.find(x => x.record_id === id);
    if (r) crud.buchungen.openDetail(r);
  };

  const todays = upcoming.filter(b => (b.fields.beginn ?? '').slice(0, 10) === format(clock, 'yyyy-MM-dd'));
  const context = todays.length > 0
    ? tx`Heute: ${namen(todays.map(who))} — ${countOf('buchungen', todays.length, appLabel('buchungen'))} im Haus.`
    : upcoming.length > 0
      ? tx`Als Nächstes: ${who(upcoming[0])} am ${formatDate(upcoming[0].fields.beginn)} (${upcoming[0].raumName}).`
      : tx`Aktuell steht keine Buchung an.`;

  const openList = list === 'offen' ? unpaid : cancelled;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        {crud.buchungen.canWrite && (
          <Button onClick={() => crud.buchungen.openCreate({})}>
            <IconPlus size={16} className="shrink-0" />
            {tx('Neue Buchung')}
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Offene Zahlung')}
              value={unpaid.length > 0 ? formatCurrency(unpaidSum) : '0'}
              icon={<IconCash size={18} className="text-muted-foreground" />}
              tone={unpaid.length > 0 ? 'warning' : 'default'}
              onClick={() => setList('offen')}
              active={list === 'offen'}
            />
            <StatStripItem
              title={tx('Kommende Buchungen')}
              value={upcoming.length}
              icon={<IconCalendarEvent size={18} className="text-muted-foreground" />}
            />
            <StatStripItem
              title={tx('Abgesagt')}
              value={cancelled.length}
              icon={<IconCalendarOff size={18} className="text-muted-foreground" />}
              onClick={() => setList(l => (l === 'abgesagt' ? 'offen' : 'abgesagt'))}
              active={list === 'abgesagt'}
            />
          </StatStrip>
        }
        primary={
          <ResourceTimeline
            events={events}
            groups={groups}
            axis="day"
            defaultRange="week"
            locale={dateFnsLocale()}
            onEventClick={ev => open(ev.id.split(':')[1] ?? '')}
            onEmptyClick={(date, group) => {
              if (!crud.buchungen.canWrite) return;
              crud.buchungen.openCreate({ raum: group, beginn: format(date, MINUTE_FMT) });
            }}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Kommende Buchungen')}
              max={6}
              items={upcoming.map(b => {
                const cancel = flowActionFor('buchungen', 'buchungsstatus', b.record_id, 'abgesagt');
                return {
                  id: b.record_id,
                  title: who(b),
                  secondLine: <span className="text-muted-foreground">{b.raumName} · {when(b)}</span>,
                  action: cancel ? { label: tx('Absagen'), onClick: cancel } : undefined,
                };
              })}
              onItemClick={open}
              empty={{ text: tx('Keine kommenden Buchungen.'), action: crud.buchungen.canWrite ? { label: tx('Neue Buchung'), onClick: () => crud.buchungen.openCreate({}) } : undefined }}
            />
            <WorkList
              title={list === 'offen' ? tx('Offene Zahlungen') : tx('Abgesagte Buchungen')}
              max={6}
              items={openList.map(b => {
                const pay = list === 'offen' ? flowActionFor('buchungen', 'zahlstatus', b.record_id, 'bezahlt') : null;
                return {
                  id: b.record_id,
                  title: who(b),
                  secondLine: (
                    <>
                      <span className={list === 'offen' ? 'font-medium text-amber-600' : 'font-medium text-muted-foreground'}>
                        {list === 'offen' ? formatCurrency(b.fields.mietpreis ?? 0) : tx('Abgesagt')}
                      </span>
                      <span className="text-muted-foreground"> · {b.raumName} · {when(b)}</span>
                    </>
                  ),
                  action: pay ? { label: tx('Bezahlt'), onClick: pay } : undefined,
                };
              })}
              onItemClick={open}
              empty={{ text: list === 'offen' ? tx('Alle Buchungen sind bezahlt.') : tx('Keine abgesagten Buchungen.') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}

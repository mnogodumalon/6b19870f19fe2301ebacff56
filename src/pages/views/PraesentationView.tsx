/**
 * src/pages/views/PraesentationView.tsx — the view „Präsentation“ the plan orders (dashboard.views).
 *
 * ROUTE   #/ansicht/praesentation — generated in App.tsx, OUTSIDE the dashboard chrome
 *         (no header, drawer or assistant: a beamer / kiosk / print surface). Never wire a route for it yourself.
 * LIVE    refreshes every 10 s through useLiveRecords (keep the hook —
 *         the report after the build checks that this page polls).
 * TYPE    read from across a room (K6, Abnahme 7: a fixed 24px read 26px at 1080 rows, the bar is 27):
 *         size by the SCREEN HEIGHT — text the room reads `style={{ fontSize: 'clamp(1.5rem, 2.8vh, 3rem)' }}`,
 *         headings `clamp(2rem, 4.5vh, 4.5rem)`, counters and the join link at least `clamp(1.25rem, 2.2vh, 2.25rem)`;
 *         never a fixed text-xl/text-2xl for content. Paging reads „Abschnitt 2 von 5“ — never a count
 *         noun like „1 Abschnitte“; a count of records goes through countOf (singular for one).
 * ROOM    the room must SEE that it is live (S-20, Abnahme 6): a „Live“ mark while the last
 *         poll succeeded (`!x.stale`), and the count of what the view shows („12 Beiträge“, via
 *         countOf from '@/config/plan' — x.records.length of the read). Both stay on screen.
 * READS   raeume (all fields); buchungen (all fields) * ERRORS  a read that fails sets `error` (`unauthorized` when nobody is signed in: ask to sign in, never „connection lost“);
 *         a write the view makes by itself (autosave) shows „Nicht gespeichert — erneut versuchen“ on an error, never „Speichert …“ for good (the rows stay the last good state). With no rows AND an
 *         error the view says so on screen (keep the `data-live-error` block) — never the empty state.
 * JOIN    a QR or link to a public page is a BOUND component from '@/components/widgets/JoinQr' — pick the page, pass nothing else:
 *           <RaumBuchenQr />   → „raum-buchen“ (Besucher wählen einen Raum und sehen Foto, Größe, Bestuhlung, Ausstattung, passende Veranstaltungsarten, Lageplan, letzte Reinigung und Hausmeister-Kontakt. Die)
 *         Never PublicPageQr / usePublicPageLink by hand for these pages, never a record's link field, and
 *         never shown only when such a field is filled: the record existing is enough (EF-15).
 * PURPOSE Auf der Buchungsseite wählt man einen Raum und sieht dazu Foto, Größe in m², Bestuhlungsart, Ausstattung (Beamer, Bühne, Küche …), die passenden Veranstaltungsarten, den Lageplan, wann der Raum zuletzt gereinigt wurde (Zeitstempel sekundengenau aus unserem Schließsystem) und die Kontaktdaten des Hau
 *
 * CONTRACT — what the overview (or a flow) and this view agree on. The overview
 * agent reads the same sentences; build EXACTLY this, never negotiate:
 *   - Auf der Buchungsseite wählt man einen Raum und sieht dazu Foto, Größe in m², Bestuhlungsart, Ausstattung (Beamer, Bühne, Küche …), die passenden Veranstaltungsarten, den Lageplan, wann der Raum zuletzt gereinigt wurde (Zeitstempel sekundengenau aus unserem Schließsystem) und die Kontaktdaten des Hau
 *
 * Rules: reads through useLiveRecords / useLiveRecord
 * (silent, stale on error, pauses hidden) — no own setInterval; `tx()` for every
 * visible string; big type, high contrast — this is read from across a room.
 */
import { format } from 'date-fns';
import { useLiveRecords } from '@/hooks/useLiveRecords';
import { appLabel, tx } from '@/i18n';
import { countOf } from '@/config/plan';
import { extractRecordId } from '@/services/livingAppsService';
import { lookupKey } from '@/lib/formatters';
import { useClock } from '@/lib/polish';
import { RaumBuchenQr } from '@/components/widgets/JoinQr';

const BIG = { fontSize: 'clamp(1.5rem, 2.8vh, 3rem)' } as const;
const MID = { fontSize: 'clamp(1.25rem, 2.2vh, 2.25rem)' } as const;

export default function PraesentationView() {
  const raeume = useLiveRecords('raeume', { intervalMs: 10000 });
  const buchungen = useLiveRecords('buchungen', { intervalMs: 10000 });
  const clock = useClock();
  const now = format(clock, "yyyy-MM-dd'T'HH:mm");
  const upcoming = buchungen.records
    .filter(b => lookupKey(b.fields.buchungsstatus) !== 'abgesagt' && (b.fields.ende ?? b.fields.beginn ?? '') >= now)
    .sort((a, b) => (a.fields.beginn ?? '').localeCompare(b.fields.beginn ?? ''));
  const stale = raeume.stale || buchungen.stale;
  return (
    <main className="min-h-dvh bg-background p-10 text-foreground space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-semibold" style={{ fontSize: 'clamp(2rem, 4.5vh, 4.5rem)' }}>{tx('Raumbelegung im Bürgerhaus')}</h1>
        <p className="text-muted-foreground" style={MID}>
          {!stale && <span className="mr-3 font-semibold text-emerald-600">● {tx('Live')}</span>}
          {countOf('buchungen', upcoming.length, appLabel('buchungen'))}
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {raeume.records.map(r => {
            const mine = upcoming.filter(b => extractRecordId(b.fields.raum) === r.record_id).slice(0, 4);
            return (
              <section key={r.record_id} className="rounded-2xl bg-card p-6 shadow-sm overflow-hidden">
                <h2 className="font-semibold truncate" style={BIG}>{r.fields.bezeichnung}</h2>
                {mine.length === 0 ? (
                  <p className="mt-3 text-emerald-600" style={MID}>{tx('Frei')}</p>
                ) : (
                  <ul className="mt-3 space-y-2" style={MID}>
                    {mine.map(b => (
                      <li key={b.record_id} className="tabular-nums">
                        {b.fields.beginn ? format(new Date(b.fields.beginn), 'dd.MM. HH:mm') : ''}
                        {b.fields.ende ? `–${format(new Date(b.fields.ende), 'HH:mm')}` : ''}
                        <span className="ml-2 text-muted-foreground">{tx('belegt')}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
        <div className="space-y-3 text-center">
          <p className="font-semibold" style={MID}>{tx('Jetzt Raum buchen')}</p>
          <RaumBuchenQr />
        </div>
      </div>
      {((raeume.error && raeume.records.length === 0) || (buchungen.error && buchungen.records.length === 0)) && (
        <p role="alert" data-live-error className="text-destructive" style={BIG}>
          {raeume.unauthorized || buchungen.unauthorized ? tx('Bitte melde dich an, um diese Ansicht zu sehen.') : tx('Die Daten konnten nicht geladen werden.')}
        </p>
      )}
    </main>
  );
}

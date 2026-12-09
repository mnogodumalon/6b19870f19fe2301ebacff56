/**
 * RaumBuchenView — the public page „raum-buchen“: choose a room, see its file and its taken times,
 * enter the booking in steps, see the price before sending. Everything the page does is the hook's.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { IconArrowLeft, IconLoader2, IconPhone, IconMail, IconMap2, IconRuler2, IconArmchair, IconSparkles } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { formatDateTime } from '@/lib/formatters';
import { fieldLookup, fieldLookups, fieldNumber, fieldText, fieldDate, type JourneyRecord } from '@/lib/journey';
import { formatFieldValue } from '@/lib/journey/format';
import { labelOf } from '@/lib/journey/rules';
import { useRaumBuchenPage } from '@/lib/journey/pages/RaumBuchen';
import { Bound } from '@/components/blocks/Bound';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';

const SLUG = 'raum-buchen';

export default function RaumBuchenView() {
  const page = useRaumBuchenPage();
  const e = page.entry;
  const thanksRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (page.state === 'sent') thanksRef.current?.focus?.();
  }, [page.state]);

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {page.base.linkedId
            ? tx('Dieser Link ist nicht mehr gültig. Bitte den aktuellen Link oder QR-Code verwenden.')
            : tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const titleOf = (r: JourneyRecord): string => fieldText(r, 'bezeichnung') || '—';
  const rateOf = (r: JourneyRecord): string => {
    const n = fieldNumber(r, 'stundensatz');
    return n === null ? '' : tx('{preis} pro Stunde').replace('{preis}', formatFieldValue('raeume', 'stundensatz', n));
  };
  const sizeOf = (r: JourneyRecord): string => {
    const n = fieldNumber(r, 'groesse_qm');
    return n === null ? '' : `${n} m²`;
  };

  // the picked room, as a file: photo, size, seating, equipment, event kinds, plan, last cleaning, caretaker
  const roomFile = (r: JourneyRecord): ReactNode => {
    const foto = fieldText(r, 'foto');
    const plan = fieldText(r, 'lageplan');
    const seating = fieldLookup(r, 'bestuhlung');
    const gear = fieldLookups(r, 'ausstattung');
    const kinds = fieldLookups(r, 'veranstaltungsarten');
    const cleaned = fieldDate(r, 'letzte_reinigung');
    const name = [fieldText(r, 'hausmeister_vorname'), fieldText(r, 'hausmeister_nachname')].filter(Boolean).join(' ');
    const phone = fieldText(r, 'hausmeister_telefon');
    const mail = fieldText(r, 'hausmeister_email');
    const chip = (k: string, label: string) => <li key={k} className="rounded-full bg-background px-3 py-1 text-sm">{label}</li>;
    return (
      <section className="flex flex-col gap-4 overflow-hidden rounded-2xl bg-muted/50 p-4 sm:p-5" data-entry-subject={r.id} aria-label={titleOf(r)}>
        {foto ? <img src={foto} alt={titleOf(r)} className="max-h-64 w-full rounded-xl object-cover" loading="lazy" /> : null}
        <div className="min-w-0">
          <p className="text-xl font-semibold leading-snug">{titleOf(r)}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--text-subtle)]">
            {sizeOf(r) ? <span className="inline-flex items-center gap-1.5"><IconRuler2 size={16} stroke={1.5} aria-hidden="true" />{sizeOf(r)}</span> : null}
            {seating ? <span className="inline-flex items-center gap-1.5"><IconArmchair size={16} stroke={1.5} aria-hidden="true" />{seating.label}</span> : null}
            {rateOf(r) ? <span className="font-medium text-foreground">{rateOf(r)}</span> : null}
          </p>
        </div>
        {gear.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <p className="inline-flex items-center gap-1.5 text-sm font-medium"><IconSparkles size={16} stroke={1.5} aria-hidden="true" />{labelOf('raeume', 'ausstattung')}</p>
            <ul className="flex flex-wrap gap-2">{gear.map(g => chip(g.key, g.label))}</ul>
          </div>
        ) : null}
        {kinds.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium">{labelOf('raeume', 'veranstaltungsarten')}</p>
            <ul className="flex flex-wrap gap-2">{kinds.map(g => chip(g.key, g.label))}</ul>
          </div>
        ) : null}
        {cleaned ? (
          <p className="text-sm text-[var(--text-subtle)]">{labelOf('raeume', 'letzte_reinigung')}: <span className="text-foreground">{formatDateTime(cleaned) || cleaned}</span></p>
        ) : null}
        {plan ? (
          <a href={plan} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
            <IconMap2 size={18} stroke={1.5} aria-hidden="true" />{tx('Lageplan öffnen')}
          </a>
        ) : null}
        {name || phone || mail ? (
          <div className="flex flex-col gap-1 border-t border-border pt-3 text-sm" data-entry-contact="">
            <p className="font-medium">{tx('Hausmeister')}{name ? `: ${name}` : ''}</p>
            <div className="flex flex-wrap gap-x-4">
              {phone ? <a href={`tel:${phone}`} className="inline-flex min-h-11 items-center gap-1.5 text-primary hover:underline"><IconPhone size={16} stroke={1.5} aria-hidden="true" />{phone}</a> : null}
              {mail ? <a href={`mailto:${mail}`} className="inline-flex min-h-11 items-center gap-1.5 text-primary hover:underline"><IconMail size={16} stroke={1.5} aria-hidden="true" />{mail}</a> : null}
            </div>
          </div>
        ) : null}
      </section>
    );
  };

  // the room choice — radios, never who has booked
  const open = e.tried && !e.subject;
  const choice = e.needsPick ? (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium" id="raum-label">{tx('Welchen Raum möchtest du mieten?')}</p>
      <div role="radiogroup" aria-labelledby="raum-label" aria-required="true" aria-invalid={open || undefined}
        className={`flex flex-col gap-2 ${open ? 'rounded-2xl ring-2 ring-destructive/40 ring-offset-2 ring-offset-background' : ''}`} data-entry-subjects="">
        {e.subjectNote ? <p className="text-sm text-[var(--text-subtle)]">{e.subjectNote}</p> : null}
        {e.subjects.map(r => {
          const on = e.picked === r.id;
          const busy = e.booking?.taken(r.id) ?? false;
          return (
            <button key={r.id} type="button" role="radio" aria-checked={on} onClick={() => e.pick(r.id)}
              className={`min-h-11 min-w-11 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${on ? 'border-primary bg-accent' : 'border-border bg-card hover:border-foreground/40'}`}>
              <span className="block font-semibold leading-snug">{titleOf(r)}</span>
              <span className="mt-0.5 block text-sm text-[var(--text-subtle)]">{[sizeOf(r), rateOf(r)].filter(Boolean).join(' · ')}</span>
              {busy ? <span className="mt-1 block text-sm font-medium text-destructive" data-entry-taken="">{tx('Im gewählten Zeitraum belegt')}</span> : null}
            </button>
          );
        })}
      </div>
      {open ? <p role="alert" className="text-sm text-destructive">{tx('Bitte wähle zuerst einen Raum.')}</p> : null}
    </div>
  ) : null;

  // taken times of the room — periods only, no names
  const shownBusy = e.booking?.busy ?? [];
  const overview = e.overview ?? [];
  const busyPanel = (e.subject && (overview.length > 0 || shownBusy.length > 0)) || overview.length > 0 ? (
    <section className="flex flex-col gap-2 rounded-2xl border border-border p-4" data-entry-overview="" aria-live="polite">
      <h2 className="text-base font-semibold">{tx('Schon belegt')}</h2>
      <ul className="flex flex-col gap-1 text-sm">
        {(shownBusy.length > 0 ? shownBusy.map(p => ({ key: `${p.start}-${p.end}`, from: p.start, to: p.end ?? p.start }))
          : overview.slice(0, 12).map(p => ({ key: `${p.from}-${p.to}`, from: p.from, to: p.to }))).map(p => (
          <li key={p.key} className="flex flex-wrap justify-between gap-2" data-entry-busy-period="">
            <span>{formatDateTime(p.from) || p.from} – {formatDateTime(p.to) || p.to}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-[var(--text-subtle)]">{tx('Alles andere ist noch frei.')}</p>
    </section>
  ) : e.subject ? (
    <p className="rounded-2xl border border-border p-4 text-sm text-[var(--text-subtle)]" data-entry-overview="">{tx('Für diesen Raum ist noch nichts belegt.')}</p>
  ) : null;

  // the blocks the owner placed (custom display) — the room's file stands in as their fallback
  const displayBlocks = e.displayBlocks.map(d => (
    <CustomSlot key={d.contract.id} slot={`${SLUG}/${d.contract.id}`} contract={d.contract} fallback={null} />
  ));

  const previewBox = e.previews.some(p => p.value !== null) || e.derived.length > 0 ? (
    <div className="rounded-xl border border-border bg-muted/40 p-3 text-sm" data-entry-preview="" aria-live="polite">
      {e.derived.map(d => (
        <p key={`d-${d.field}`} className="flex flex-wrap justify-between gap-2">
          <span>{labelOf('buchungen', d.field)}</span>
          <span className="font-semibold" data-entry-derived={d.field}>{formatFieldValue('buchungen', d.field, d.value ?? 0)}</span>
        </p>
      ))}
      {e.previews.filter(p => p.value !== null).map(p => (
        <p key={p.field} className="flex flex-wrap justify-between gap-2">
          <span>{tx('Mietpreis')}</span>
          <span className="text-base font-semibold" data-entry-preview-value={p.field}>{formatFieldValue('buchungen', p.field, p.value)}</span>
        </p>
      ))}
    </div>
  ) : null;

  const field = (k: string): ReactNode => {
    if (!e.fields.includes(k)) return null;
    const fb = e.fieldBlock(k);
    const kind = e.form.rules[k]?.kind;
    const wide = kind === 'textarea';
    const drawn = <Bound key={k} form={e.form} name={k} rows={4} className={wide ? 'sm:col-span-2' : undefined} />;
    return fb ? <div key={k} className="sm:col-span-2"><CustomSlot slot={`${SLUG}/${fb.id}`} contract={fb} fallback={drawn} /></div> : drawn;
  };

  const sendState = e.submit.error ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p>
  ) : e.blocked && !(e.needsPick && !e.subject) ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p>
  ) : null;

  let body: ReactNode;
  if (e.uncertain && page.state !== 'sent') {
    body = (
      <div className="flex flex-col items-start gap-3" role="alert" data-entry-state="uncertain">
        <p className="text-sm">{e.uncertain}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        <p className="text-sm text-muted-foreground">{tx('Gerade ist kein Raum zur Auswahl. Schau später noch einmal vorbei.')}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <div className="flex flex-col gap-4" data-entry-state="done">
        <SuccessCard focusRef={thanksRef} tabIndex={-1} className="outline-none" role="status"
          heading={tx('Danke — deine Buchung ist gespeichert.')}
          rows={[...(e.subject ? [{ key: 'subject', label: tx('Raum'), value: titleOf(e.subject) }] : []),
            ...e.sent.map(row => ({ key: row.key, label: row.label, value: row.value }))]} rowsProps={{ 'data-entry-sent': '' }}
          actions={(
            <Button type="button" variant="outline" className="min-h-11" onClick={e.another} data-journey-again="">{tx('Weiteren Raum buchen')}</Button>
          )} />
      </div>
    );
  } else {
    const W = e.wizard;
    if (!W) {
      body = <p className="text-sm" role="alert">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>;
    } else {
      body = (
        <div className="flex flex-col gap-6">
          {displayBlocks}
          <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain"
            answers={e.needsPick && e.subject ? [{ key: 'subject', label: tx('Raum'), value: titleOf(e.subject), step: W.pickStep }] : undefined}>
            {W.steps.map((keys, i) => {
              const n = i + 1;
              const last = n === W.steps.length && !W.review;
              const isPick = n === W.pickStep;
              const hasTime = keys.some(k => k === 'beginn' || k === 'ende');
              return (
                <WizardStep key={`step-${n}`} label={page.stepTitles[i] || (isPick ? tx('Raum & Zeit') : tx('Deine Angaben'))}>
                  <form
                    onSubmit={ev => {
                      if (last) { void e.send(ev); return; }
                      ev.preventDefault();
                      ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                    }}
                    noValidate className="flex flex-col gap-4" data-entry-state="form" data-entry-step={n}>
                    {isPick ? choice : null}
                    {isPick && e.subject ? roomFile(e.subject) : null}
                    {isPick || hasTime ? busyPanel : null}
                    {!isPick && e.subject ? <p className="text-sm text-[var(--text-subtle)]">{tx('Raum')}: <span className="font-medium text-foreground">{titleOf(e.subject)}</span></p> : null}
                    <div className="grid gap-3 sm:grid-cols-2" data-entry-fields="">{keys.map(field)}</div>
                    {last ? (
                      <>
                        {previewBox}
                        {sendState}
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                          <Button type="button" variant="ghost" className="min-h-11 gap-1.5" onClick={() => W.go(n - 1)} data-journey-back="">
                            <IconArrowLeft size={16} aria-hidden="true" />{tx('Zurück')}
                          </Button>
                          <Button type="submit" disabled={e.submit.submitting} className="min-h-11 w-full sm:w-auto" data-journey-confirm="">
                            {e.submit.submitting ? <IconLoader2 size={16} stroke={1.5} className="mr-2 animate-spin" aria-hidden="true" /> : null}
                            {e.submit.submitting ? tx('Wird gesendet …') : tx('Absenden')}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <StepNav onNext={W.check} nextStepLabel={n === W.steps.length ? tx('Prüfen') : page.stepTitles[n] || undefined} />
                    )}
                  </form>
                </WizardStep>
              );
            })}
            {W.review ? (
              <WizardStep key="review" label={tx('Prüfen')}>
                <div className="flex flex-col gap-4">
                  <SummaryStep
                    forms={[e.form]}
                    submit={e.submit}
                    variants={[{ id: 'send', label: tx('Absenden'), confirm: () => e.send() }]}
                    items={e.subject ? [{ key: 'subject', label: tx('Raum'), value: titleOf(e.subject), ...(e.needsPick ? { step: W.pickStep } : {}) }] : []}
                  >
                    {previewBox}
                  </SummaryStep>
                  {sendState}
                </div>
              </WizardStep>
            ) : null}
          </IntentWizardShell>
        </div>
      );
    }
  }

  return (
    <PublicShell title={page.heading} description={page.lead || undefined}>
      {body}
    </PublicShell>
  );
}

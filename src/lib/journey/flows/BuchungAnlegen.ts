/**
 * useBuchungAnlegenFlow — the plumbing of the flow « Buchung anlegen », generated from the plan.
 *
 * Writes `buchungen`: asks `raum`, `beginn`, `ende`, `mietdauer_stunden`, `vorname`, `nachname`, `verein`, `verein_webseite`, `email`, `telefon`, `anlass`; sets `buchungsstatus`, `zahlstatus` itself.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 3)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   const flow = useBuchungAnlegenFlow({
 *     steps: { raum: 1, beginn: 2, ende: 2, mietdauer_stunden: 2, vorname: 2, nachname: 2, verein: 2, verein_webseite: 2, email: 2, telefon: 2, anlass: 2 },
 *     items: { raum: r => ({ id: r.id, title: fieldText(r, 'bezeichnung') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <EntitySelectStep {...flow.picks.raum.select} {...flow.pick('raum')} />
 *     <Bound form={flow.forms.buchungen} name="beginn" />
 *     <Bound form={flow.forms.buchungen} name="ende" />
 *     <Bound form={flow.forms.buchungen} name="mietdauer_stunden" />
 *     <Bound form={flow.forms.buchungen} name="vorname" />
 *     <Bound form={flow.forms.buchungen} name="nachname" />
 *     <Bound form={flow.forms.buchungen} name="verein" />
 *     <Bound form={flow.forms.buchungen} name="verein_webseite" />
 *     <Bound form={flow.forms.buchungen} name="email" />
 *     <Bound form={flow.forms.buchungen} name="telefon" />
 *     <Bound form={flow.forms.buchungen} name="anlass" />
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} />}
 *   </IntentWizardShell>
 */
import { useEffect, useRef, useState } from 'react';
import { readJourneyExtra, writeJourneyExtra } from '@/lib/journey/draft';
import { DOOR_PARENTS, nounOne } from '@/config/plan';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion,  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep, type PlanContext, type SummaryItem,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { readOnly } from '@/lib/journey/port';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
import { entityLabel } from '@/lib/journey/rules';

export type BuchungAnlegenFieldKey = 'anlass' | 'beginn' | 'email' | 'ende' | 'mietdauer_stunden' | 'nachname' | 'raum' | 'telefon' | 'verein' | 'verein_webseite' | 'vorname';

export interface BuchungAnlegenForms {
  buchungen: StepForm<'buchungen'>;
}

// Alias so the option generics stay readable.
type Key = BuchungAnlegenFieldKey;

export interface BuchungAnlegenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    raum?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
  /** A page-side narrowing per pick, on top of the plan's filter (J-3): the
   *  questions of the picked event, the open ones — `r => fieldRef(r, 'veranstaltung') === eventId`. */
  where?: {
    raum?: (record: JourneyRecord) => boolean;
  };
  /** The plan's checks BEFORE the write (custom-block spec, step 2: they had no way into the send — the page may
   *  not call useJourneySubmit next to its hook): fresh reads, the sentence that refuses, or null. */
  check?: (ctx: PlanContext) => Promise<string | null | undefined> | string | null | undefined;
}

const DEFAULT_STEPS: Record<string, number> = {"anlass": 2, "beginn": 2, "email": 2, "ende": 2, "mietdauer_stunden": 2, "nachname": 2, "raum": 1, "telefon": 2, "verein": 2, "verein_webseite": 2, "vorname": 2};
/** The door a page of this flow reads through — one stable object, no write on it. */
const flowReadPort = readOnly(servicePort);

export const BUCHUNGANLEGEN_REVIEW_STEP = 3;

function fromPick<T>(pick: { recordOf(id: string): JourneyRecord | undefined }, form: StepForm, field: string, read: (r: JourneyRecord) => T): T | undefined {
  const id = form.get(field);
  const rec = typeof id === 'string' && id ? pick.recordOf(id) : undefined;
  return rec ? read(rec) : undefined;
}
// local calendar day — the ISO-string of a Date is UTC and flips the date in the evening (J-7)
function isoDaysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Returns T, not Partial<T>: a Record's index signature is already "maybe
// absent", and Partial<Record<string, string>> does not assign to the
// Record<string, string> useStepForm wants (tsc, live 23.09.2026 — eight
// errors, one per hook, caught only in the sandbox build).
function only<T extends Record<string, unknown>>(obj: T | undefined, keys: string[]): T | undefined {
  if (!obj) return undefined;
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out as T;
}

function hasValues(form: StepForm): boolean {
  return form.keys.some(k => !isEmptyValue(form.values[k]));
}

export function useBuchungAnlegenFlow(options: BuchungAnlegenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const buchungen = useStepForm('buchungen', {
    fields: ["raum", "beginn", "ende", "mietdauer_stunden", "vorname", "nachname", "verein", "verein_webseite", "email", "telefon", "anlass"],
    steps: only(steps, ["raum", "beginn", "ende", "mietdauer_stunden", "vorname", "nachname", "verein", "verein_webseite", "email", "telefon", "anlass"]) as Record<string, number>,
    // the plan builds a value from these — required here, whatever the app's base view says
    required: { mietdauer_stunden: true, raum: true },
    initial: only(options.initial as FormValues | undefined, ["raum", "beginn", "ende", "mietdauer_stunden", "vorname", "nachname", "verein", "verein_webseite", "email", "telefon", "anlass"]),
    messages: only(options.messages as Record<string, string> | undefined, ["raum", "beginn", "ende", "mietdauer_stunden", "vorname", "nachname", "verein", "verein_webseite", "email", "telefon", "anlass"]),
  });
  const forms: BuchungAnlegenForms = { buchungen };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [buchungen];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  const searches = {
    raum: useRecordSearch(servicePort, 'raeume', withPickPolicy('raum', {
      searchFields: ["bezeichnung"] as never,
      where: options.where?.raum,
      toItem: options.items?.raum as never,
      claim: 'buchungen.raum',
    })),
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  // what the person sees under the search field: the rule that narrows the
  // pick (the owner's, else the plan's) — and the link that changes it
  const hintFor = (key: string, entity: EntityKey, planned: PickWhere | null) => pickHint(key, planned,
    w => whereSentence(w, f => labelOf(entity, f), (f, v) => optionsOf(entity, f).find(o => o.key === String(v))?.label ?? String(v)),
    `#/verwaltung/anwendung?line=intent:buchung-anlegen:read:${entity}`);
  // a fixed value the flow sets itself, as a review row with the link that changes it
  const setting = (entity: EntityKey, field: string, value: unknown): SummaryItem => ({
    key: `setting:${entity}.${field}`, label: labelOf(entity, field),
    value: optionsOf(entity, field).find(o => o.key === String(value))?.label ?? String(value ?? ''),
    href: `#/verwaltung/anwendung?line=intent:buchung-anlegen:write:${entity}.${field}`,
  });
  const picks = {
    raum: { ...searches.raum, select: { ...searches.raum.select, create: false as boolean, hint: hintFor('raum', 'raeume', null as PickWhere | null) } },
  };

  const plan: PlanStep[] = [
    {
      key: 'buchungen', entity: 'buchungen', form: buchungen, label: nounOne('buchungen', entityLabel('buchungen')), primary: true,
      values: (): FormValues => ({
        buchungsstatus: policyFixedValue('buchungen', 'buchungsstatus') ?? "gebucht",
        zahlstatus: policyFixedValue('buchungen', 'zahlstatus') ?? "offen",
      }),

      // the review shows what this step sets itself — changeable on „Deine Anwendung“, not here
      settings: () => [setting('buchungen', 'buchungsstatus', policyFixedValue('buchungen', 'buchungsstatus') ?? "gebucht"), setting('buchungen', 'zahlstatus', policyFixedValue('buchungen', 'zahlstatus') ?? "offen")],
    },
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'buchung-anlegen', ...(options.check ? { check: options.check } : {}), onSuccess: (r) => {
    // EF-51: a created or changed parent record keeps its pair of doors in step (made, closed, reopened)
    for (const [k, rec] of Object.entries(r.records)) {
      const ent = plan.find(s => s.key === k)?.entity;
      if (ent && Object.values(DOOR_PARENTS).some(d => d.entity === ent)) void syncDoorsAfterWrite(ent, rec.id, rec.fields);
    }
  } });

  // A typed field the plan prefills from the picked record (`user:from_pick`),
  // still the person's to change: filled once, only while empty (PV-12)
  const prefillFrom = (pickKey: string, rec: JourneyRecord) => {
    void pickKey; void rec;
  };

  // Opened with `?<field>=<value>` for a field this flow asks — a dashboard
  // link that pre-picks the event, a form that hands the question on (J-2):
  // a typed field takes the value while it is empty (a draft wins), a pick
  // loads the record, takes it into the pick and selects it WITH its name.
  // `initial` with a bare record id gets its name the same way.
  const [linkedParams] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? ''));
  useEffect(() => {
    let on = true;
    const coerce = (form: StepForm, key: string, raw: string): unknown => {
      const kind = form.rules[key]?.kind;
      if (kind === 'number') { const n = Number(raw); return Number.isFinite(n) ? n : raw; }
      if (kind === 'bool') return raw === 'true' || raw === '1' || raw === 'ja';
      return raw;
    };
    { const v = linkedParams.get('beginn'); if (v !== null && isEmptyValue(buchungen.get('beginn'))) (buchungen.set as (k: string, v: unknown) => void)('beginn', coerce(buchungen, 'beginn', v)); }
    { const v = linkedParams.get('ende'); if (v !== null && isEmptyValue(buchungen.get('ende'))) (buchungen.set as (k: string, v: unknown) => void)('ende', coerce(buchungen, 'ende', v)); }
    { const v = linkedParams.get('mietdauer_stunden'); if (v !== null && isEmptyValue(buchungen.get('mietdauer_stunden'))) (buchungen.set as (k: string, v: unknown) => void)('mietdauer_stunden', coerce(buchungen, 'mietdauer_stunden', v)); }
    { const v = linkedParams.get('vorname'); if (v !== null && isEmptyValue(buchungen.get('vorname'))) (buchungen.set as (k: string, v: unknown) => void)('vorname', coerce(buchungen, 'vorname', v)); }
    { const v = linkedParams.get('nachname'); if (v !== null && isEmptyValue(buchungen.get('nachname'))) (buchungen.set as (k: string, v: unknown) => void)('nachname', coerce(buchungen, 'nachname', v)); }
    { const v = linkedParams.get('verein'); if (v !== null && isEmptyValue(buchungen.get('verein'))) (buchungen.set as (k: string, v: unknown) => void)('verein', coerce(buchungen, 'verein', v)); }
    { const v = linkedParams.get('verein_webseite'); if (v !== null && isEmptyValue(buchungen.get('verein_webseite'))) (buchungen.set as (k: string, v: unknown) => void)('verein_webseite', coerce(buchungen, 'verein_webseite', v)); }
    { const v = linkedParams.get('email'); if (v !== null && isEmptyValue(buchungen.get('email'))) (buchungen.set as (k: string, v: unknown) => void)('email', coerce(buchungen, 'email', v)); }
    { const v = linkedParams.get('telefon'); if (v !== null && isEmptyValue(buchungen.get('telefon'))) (buchungen.set as (k: string, v: unknown) => void)('telefon', coerce(buchungen, 'telefon', v)); }
    { const v = linkedParams.get('anlass'); if (v !== null && isEmptyValue(buchungen.get('anlass'))) (buchungen.set as (k: string, v: unknown) => void)('anlass', coerce(buchungen, 'anlass', v)); }
    {
      const cur = forms.buchungen.get('raum');
      const fromLink = linkedParams.get('raum');
      const unnamed = typeof cur === 'string' && cur !== '' && !forms.buchungen.labels[cur] ? cur : null;
      const id = fromLink && isEmptyValue(cur) ? fromLink : unnamed;
      if (id) void servicePort.get('raeume', id).then(rec => {
        if (!on || !rec) return;
        picks.raum.adopt(rec);
        const name = picks.raum.labelOf(rec.id) ?? rec.id;
        (forms.buchungen.set as (k: string, v: unknown, l?: string) => void)('raum', rec.id, name);
        prefillFrom('raum', rec);
      }).catch(() => undefined);
    }
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, []);

  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: BuchungAnlegenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined; recordOf?(id: string): JourneyRecord | undefined }>)[field];
    return {
      selectedId: (typeof owner.get(field) === 'string' ? (owner.get(field) as string) : null) || null,
      // `field as never` collapsed the conditional SetArgs<E, never> to never and
      // no argument was assignable any more (tsc, live 23.09.2026); widen `set`
      // itself instead — the label stays a required third argument.
      onSelect: (id: string) => {
        (owner.set as (k: string, v: unknown, l?: string) => void)(field, id, search?.labelOf(id));
        const rec = search?.recordOf?.(id);
        if (rec) prefillFrom(field, rec);
      },
    };
  };
  /** Props for a multi-record pick step: {...flow.picks.x.select} {...flow.pickMany('x')} */
  const pickMany = (field: BuchungAnlegenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)));
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); };

  return {
    slug: 'buchung-anlegen' as const,
    draftKey: 'buchung-anlegen' as const,    entity: 'buchungen' as const,
    form: buchungen,
    forms, formList, picks, submit, steps,    reviewStep: BUCHUNGANLEGEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    // READ ONLY (list, count, get): the hook's submit plan is the one way this flow
    // writes — `flow.port.create` / `.update` do not exist, in the type or at runtime.
    port: flowReadPort,
  };
}

export type BuchungAnlegenFlow = ReturnType<typeof useBuchungAnlegenFlow>;

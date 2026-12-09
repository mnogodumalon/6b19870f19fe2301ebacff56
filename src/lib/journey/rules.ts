/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { formatDate, formatDateTime } from '@/lib/formatters';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'raeume' | 'buchungen';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "raeume": "bezeichnung" | "hausmeister_vorname" | "hausmeister_nachname" | "hausmeister_telefon" | "hausmeister_email" | "hausverwaltung_webseite";
  "buchungen": "vorname" | "nachname" | "verein" | "verein_webseite" | "email" | "telefon" | "anlass";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "raeume": never;
  "buchungen": "raum";
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "raeume": {
    "key": "raeume",
    "appId": "6b1986f65f0432477545b843",
    "label": "Räume",
    "pascal": "Raeume",
    "single": "RaeumeEntry"
  },
  "buchungen": {
    "key": "buchungen",
    "appId": "6b1986fb8ad66011f52e77b8",
    "label": "Buchungen",
    "pascal": "Buchungen",
    "single": "BuchungenEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "raeume": {
    "bezeichnung": {
      "key": "bezeichnung",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Raumbezeichnung",
      "writable": true,
      "maxLength": 4000
    },
    "foto": {
      "key": "foto",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Foto des Raums",
      "writable": false
    },
    "groesse_qm": {
      "key": "groesse_qm",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Größe in m²",
      "writable": true
    },
    "bestuhlung": {
      "key": "bestuhlung",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Bestuhlungsart",
      "writable": true,
      "options": [
        "reihen",
        "tische",
        "parlament",
        "u_form",
        "frei"
      ]
    },
    "ausstattung": {
      "key": "ausstattung",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Ausstattung",
      "writable": true,
      "options": [
        "beamer",
        "buehne",
        "kueche",
        "tonanlage",
        "wlan",
        "barrierefrei"
      ]
    },
    "veranstaltungsarten": {
      "key": "veranstaltungsarten",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Passende Veranstaltungsarten",
      "writable": true,
      "options": [
        "vereinsfeier",
        "private_feier",
        "versammlung",
        "seminar",
        "konzert",
        "kochkurs"
      ]
    },
    "lageplan": {
      "key": "lageplan",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Lageplan",
      "writable": false
    },
    "letzte_reinigung": {
      "key": "letzte_reinigung",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Zuletzt gereinigt (Zeitstempel aus dem Schließsystem)",
      "writable": true
    },
    "stundensatz": {
      "key": "stundensatz",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Stundensatz in Euro",
      "writable": true,
      "format": "currency"
    },
    "hausmeister_vorname": {
      "key": "hausmeister_vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hausmeister Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "hausmeister_nachname": {
      "key": "hausmeister_nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hausmeister Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "hausmeister_telefon": {
      "key": "hausmeister_telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Hausmeister Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "hausmeister_email": {
      "key": "hausmeister_email",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "Hausmeister E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "hausverwaltung_webseite": {
      "key": "hausverwaltung_webseite",
      "fulltype": "string/url",
      "kind": "url",
      "required": false,
      "label": "Webseite der Hausverwaltung",
      "writable": true,
      "autoComplete": "url"
    }
  },
  "buchungen": {
    "raum": {
      "key": "raum",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Raum",
      "writable": true,
      "targetAppId": "6b1986f65f0432477545b843",
      "targetEntity": "raeume"
    },
    "beginn": {
      "key": "beginn",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": true,
      "label": "Beginn",
      "writable": true
    },
    "ende": {
      "key": "ende",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": true,
      "label": "Ende",
      "writable": true
    },
    "mietdauer_stunden": {
      "key": "mietdauer_stunden",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Mietdauer in Stunden",
      "writable": true
    },
    "mietpreis": {
      "key": "mietpreis",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Mietpreis in Euro (Stundensatz mal Dauer)",
      "writable": true,
      "format": "currency"
    },
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "verein": {
      "key": "verein",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Verein",
      "writable": true,
      "maxLength": 4000
    },
    "verein_webseite": {
      "key": "verein_webseite",
      "fulltype": "string/url",
      "kind": "url",
      "required": false,
      "label": "Webseite des Vereins (optional)",
      "writable": true,
      "autoComplete": "url"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": true,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "telefon": {
      "key": "telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": true,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "anlass": {
      "key": "anlass",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": true,
      "label": "Anlass",
      "writable": true
    },
    "buchungsstatus": {
      "key": "buchungsstatus",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Buchungsstatus",
      "writable": true,
      "options": [
        "gebucht",
        "abgesagt"
      ]
    },
    "zahlstatus": {
      "key": "zahlstatus",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": false,
      "label": "Zahlung per Karte",
      "writable": true,
      "options": [
        "offen",
        "bezahlt"
      ]
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "raeume": [
    {
      "kind": "choice",
      "field": "bestuhlung",
      "count": 5
    }
  ],
  "buchungen": [
    {
      "kind": "range",
      "from": "beginn",
      "to": "ende"
    },
    {
      "kind": "choice",
      "field": "buchungsstatus",
      "count": 2
    },
    {
      "kind": "choice",
      "field": "zahlstatus",
      "count": 2
    },
    {
      "kind": "record",
      "field": "raum",
      "targetEntity": "raeume"
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "raeume": [
    "bezeichnung"
  ],
  "buchungen": [
    "vorname",
    "nachname"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
/** A date reads as a date (a target whose only readable fields are `beginn`/`ende` — Doodle KB 6),
 *  a number as a number; a record URL or a bare id is never a name (0.0.389). */
export function displayPart(v: unknown): string {
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return formatDate(s);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return formatDateTime(s);
    if (/^https?:\/\//.test(s) || /^[0-9a-f]{24}$/i.test(s)) return '';
    return s;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

/** „Nicht ausgefüllt“ for a required field, by its kind: a checkbox that is
 *  `false` is NOT filled — the person did not consent (live 03.11.2026: a
 *  consent page validated with the box unticked and the grant took it). Every
 *  other kind is isEmptyValue. */
export function isUnfilled(entity: EntityKey, key: string, v: unknown): boolean {
  if (ruleOf(entity, key)?.kind === 'bool') return v !== true;
  return isEmptyValue(v);
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}

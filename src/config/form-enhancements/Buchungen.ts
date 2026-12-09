// Auto-generated. Per-entity form-enhancements config for "Buchungen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["raum", {"row": ["beginn", "ende"]}, {"row": ["mietdauer_stunden", "mietpreis"], "cols": "1fr 1fr"}, {"row": ["vorname", "nachname"]}, {"row": ["email", "telefon"], "cols": "1fr 1fr"}, {"row": ["buchungsstatus", "zahlstatus"], "cols": "1fr 1fr"}, "verein", "verein_webseite", "anlass"],
  defaults: {
    'beginn': { kind: 'today', withTime: true },
    'buchungsstatus': { kind: 'lookup', key: 'gebucht', label: 'Gebucht' },
    'zahlstatus': { kind: 'lookup', key: 'offen', label: 'Offen' },
  },
  computed: {
    'mietdauer_stunden': { kind: 'dateDiff', from: 'beginn', to: 'ende', unit: 'hours' },
    '_buchung_dauer_stunden': { kind: 'dateDiff', from: 'beginn', to: 'ende', unit: 'hours' },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};

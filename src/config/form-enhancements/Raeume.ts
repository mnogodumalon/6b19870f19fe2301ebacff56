// Auto-generated. Per-entity form-enhancements config for "Räume".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["bezeichnung", {"row": ["groesse_qm", "stundensatz"], "cols": "1fr 1fr"}, "bestuhlung", "ausstattung", "veranstaltungsarten", {"row": ["hausmeister_vorname", "hausmeister_nachname"]}, {"row": ["hausmeister_telefon", "hausmeister_email"], "cols": "1fr 1fr"}, "hausverwaltung_webseite", "letzte_reinigung"],
  defaults: {},
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};

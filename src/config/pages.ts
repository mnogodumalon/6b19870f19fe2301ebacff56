/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "raum-buchen": {
    "slug": "raum-buchen",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "subject",
        "entity": "raeume",
        "parentRef": null,
        "mode": "all",
        "conditions": [],
        "maxRecords": null,
        "title": "bezeichnung",
        "body": [
          "groesse_qm",
          "bestuhlung",
          "letzte_reinigung",
          "stundensatz",
          "hausmeister_vorname",
          "hausmeister_nachname",
          "hausmeister_telefon",
          "hausmeister_email",
          "hausverwaltung_webseite"
        ],
        "scopedByDoor": false
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "buchungen",
        "fields": [
          {
            "key": "beginn",
            "required": true
          },
          {
            "key": "ende",
            "required": true
          },
          {
            "key": "mietdauer_stunden",
            "required": true
          },
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "verein",
            "required": false
          },
          {
            "key": "verein_webseite",
            "required": false
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "telefon",
            "required": true
          },
          {
            "key": "anlass",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": "raum",
        "customBlocks": [
          {
            "id": "belegungsplan",
            "kind": "display",
            "binds": "",
            "fields": [],
            "uses": [
              "buchungen"
            ],
            "place": "before"
          }
        ]
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "raum",
        "source": "raeume"
      }
    ],
    "counters": [],
    "previews": [
      {
        "field": "mietpreis",
        "tree": {
          "op": "mul",
          "left": {
            "kind": "field",
            "key": "mietdauer_stunden"
          },
          "right": {
            "kind": "applookup",
            "ownKey": "raum",
            "lookupKey": "stundensatz"
          }
        }
      }
    ],
    "extras": [],
    "reads": {
      "raeume": [
        "stundensatz"
      ]
    },
    "choices": [
      {
        "id": "booking",
        "on": {
          "part": "main",
          "field": null
        },
        "source": {
          "kind": "period",
          "from": "beginn",
          "to": "ende",
          "unit": "time"
        },
        "taken": {
          "entity": "buchungen",
          "per": "raum",
          "keys": [],
          "period": {
            "from": "beginn",
            "to": "ende"
          },
          "free": {
            "statusField": "buchungsstatus",
            "freeKeys": [
              "abgesagt"
            ]
          },
          "skip": null
        },
        "max": {
          "each": 1,
          "stock": null,
          "perSend": null
        }
      }
    ]
  }
};

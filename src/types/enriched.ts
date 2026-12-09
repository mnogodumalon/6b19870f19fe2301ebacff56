import type { Buchungen } from './app';

export type EnrichedBuchungen = Buchungen & {
  raumName: string;
};

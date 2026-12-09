// Generated from the plan — the page „raum-buchen“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useRaumBuchenPage } from '@/lib/journey/pages/RaumBuchen';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function RaumBuchen() {
  return <DesignedPage slug="raum-buchen" blocks={PAGE_BLOCKS['raum-buchen']} page={useRaumBuchenPage()} draw={DRAW} />;
}

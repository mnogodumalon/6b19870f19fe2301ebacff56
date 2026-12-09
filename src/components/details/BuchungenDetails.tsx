import type { Buchungen, Raeume } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface BuchungenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Buchungen;
  /** N:1-Ziel „Raeume": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  raeumeList: Raeume[];
  /** Klick auf die Raeume-Relation → overlay.push auf dessen Detail. */
  onOpenRaeume?: (record: Raeume) => void;
}

export function BuchungenDetails({
  record,
  raeumeList,
  onOpenRaeume,
}: BuchungenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const raumTarget = raeumeList.find(r => r.record_id === extractRecordId(record.fields.raum));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('buchungen', 'beginn')} value={record.fields.beginn} format="datetime" />
        <RecordField label={fieldLabel('buchungen', 'ende')} value={record.fields.ende} format="datetime" />
        <RecordField label={fieldLabel('buchungen', 'mietdauer_stunden')} value={record.fields.mietdauer_stunden} format="text" />
        <RecordField label={fieldLabel('buchungen', 'mietpreis')} value={record.fields.mietpreis} format="text" />
        <RecordField label={fieldLabel('buchungen', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('buchungen', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('buchungen', 'verein')} value={record.fields.verein} format="text" />
        <RecordField label={fieldLabel('buchungen', 'verein_webseite')} value={record.fields.verein_webseite} format="url" />
        <RecordField label={fieldLabel('buchungen', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('buchungen', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('buchungen', 'anlass')} value={record.fields.anlass} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('buchungen', 'buchungsstatus')} value={record.fields.buchungsstatus} format="pill" />
        <RecordField label={fieldLabel('buchungen', 'zahlstatus')} value={record.fields.zahlstatus} format="pill" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('buchungen', 'raum')}
          name={raumTarget ? (displayNameOf('raeume', raumTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[raumTarget?.fields.hausmeister_telefon, raumTarget?.fields.hausmeister_email].filter(Boolean).join(' · ') || undefined}
          onClick={raumTarget && onOpenRaeume ? () => onOpenRaeume!(raumTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.BUCHUNGEN} recordId={record.record_id} readOnly={!perms.canWrite('buchungen')} />
    </>
  );
}

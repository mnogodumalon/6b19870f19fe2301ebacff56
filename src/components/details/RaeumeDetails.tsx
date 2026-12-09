import type { Raeume, Buchungen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface RaeumeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Raeume;
  /** 1:N „Buchungen" (raum): VOLLE Liste — der Block filtert auf diesen Record. */
  buchungenList: Buchungen[];
  /** Zeilen-Klick → overlay.push auf das Buchungen-Detail (nie der Edit-Dialog). */
  onOpenBuchungen: (record: Buchungen) => void;
  /** Kontextuelles „+": öffnet den Buchungen-Dialog mit diesem Record vorgesetzt. */
  onAddBuchungen?: () => void;
}

export function RaeumeDetails({
  record,
  buchungenList,
  onOpenBuchungen,
  onAddBuchungen,
}: RaeumeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('raeume', 'bezeichnung')} value={record.fields.bezeichnung} format="text" />
        <RecordField label={fieldLabel('raeume', 'foto')} className="md:col-span-2">
          {record.fields.foto ? (
            <MediaThumbnail src={record.fields.foto as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('raeume', 'groesse_qm')} value={record.fields.groesse_qm} format="text" />
        <RecordField label={fieldLabel('raeume', 'bestuhlung')} value={record.fields.bestuhlung} format="pill" />
        <RecordField label={fieldLabel('raeume', 'ausstattung')} value={Array.isArray(record.fields.ausstattung) ? record.fields.ausstattung.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('raeume', 'veranstaltungsarten')} value={Array.isArray(record.fields.veranstaltungsarten) ? record.fields.veranstaltungsarten.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('raeume', 'lageplan')} className="md:col-span-2">
          {record.fields.lageplan ? (
            <MediaThumbnail src={record.fields.lageplan as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('raeume', 'letzte_reinigung')} value={record.fields.letzte_reinigung} format="datetime" />
        <RecordField label={fieldLabel('raeume', 'stundensatz')} value={record.fields.stundensatz} format="text" />
        <RecordField label={fieldLabel('raeume', 'hausmeister_vorname')} value={record.fields.hausmeister_vorname} format="text" />
        <RecordField label={fieldLabel('raeume', 'hausmeister_nachname')} value={record.fields.hausmeister_nachname} format="text" />
        <RecordField label={fieldLabel('raeume', 'hausmeister_telefon')} value={record.fields.hausmeister_telefon} format="text" />
        <RecordField label={fieldLabel('raeume', 'hausmeister_email')} value={record.fields.hausmeister_email} format="email" />
        <RecordField label={fieldLabel('raeume', 'hausverwaltung_webseite')} value={record.fields.hausverwaltung_webseite} format="url" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('buchungen')}
        items={buchungenList.filter(r => extractRecordId(r.fields.raum) === record.record_id)}
        map={r => ({ name: displayNameOf('buchungen', r.fields as Record<string, unknown>) || appLabel('buchungen'), meta: displayPart(r.fields.beginn) })}
        onOpen={onOpenBuchungen}
        onAdd={onAddBuchungen}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.RAEUME} recordId={record.record_id} readOnly={!perms.canWrite('raeume')} />
    </>
  );
}

/**
 * Zahlung verbuchen — 2-Schritt-Wizard.
 * Steps: 1) Gebuchte Buchung mit offener Zahlung wählen → 2) Prüfen & als bezahlt markieren.
 * Reads: buchungen (gebucht + zahlstatus offen). Writes: buchungen.zahlstatus (update via flow hook).
 * Composes: IntentWizardShell, EntitySelectStep, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, formatFieldValue } from '@/lib/journey';
import { useZahlungVerbuchenFlow } from '@/lib/journey/flows/ZahlungVerbuchen';
import { tx } from '@/i18n';

export default function ZahlungVerbuchenPage() {
  const [step, setStep] = useState(1);
  const flow = useZahlungVerbuchenFlow({
    steps: { buchungen: 1 },
    items: {
      buchungen: (r, ctx) => ({
        id: r.id,
        title: fieldText(r, 'nachname') || tx('Ohne Namen'),
        subtitle: [
          ctx.ref('raum'),
          formatFieldValue('buchungen', 'beginn', r.fields.beginn),
          formatFieldValue('buchungen', 'mietpreis', r.fields.mietpreis),
        ].filter(Boolean).join(' · '),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Zahlung verbuchen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine Buchung mit offener Kartenzahlung als bezahlt markieren.'),
        needs: [tx('Name der buchenden Person')],
      }}
    >
      <WizardStep label={tx('Buchung')} description={tx('Welche gebuchte Buchung wurde per Karte bezahlt?')}>
        <EntitySelectStep
          {...flow.picks.buchungen.select}
          {...flow.pick('buchungen')}
          searchPlaceholder={tx('Nachname suchen …')}
          emptyText={tx('Keine gebuchte Buchung mit offener Zahlung vorhanden.')}
        />
      </WizardStep>
      <WizardStep label={tx('Prüfen')} description={tx('Zahlung als bezahlt markieren.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'zahlstatus', label: tx('Zahlung per Karte'), value: tx('Bezahlt') }]}
            whatHappensNext={tx('Die Buchung steht danach als bezahlt in der Übersicht.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Neue Buchung anlegen'), href: '#/intents/buchung-anlegen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}

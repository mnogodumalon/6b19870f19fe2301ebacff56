/**
 * Buchung absagen — 2-Schritt-Wizard.
 * Steps: 1) Gebuchte Buchung auswählen → 2) Absage bestätigen.
 * Reads: buchungen (raum, beginn, ende, nachname, anlass). Writes: buchungen (buchungsstatus = abgesagt).
 * Composes: IntentWizardShell, EntitySelectStep, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate } from '@/lib/journey';
import { useBuchungAbsagenFlow } from '@/lib/journey/flows/BuchungAbsagen';
import { tx } from '@/i18n';

function shortDate(iso: string | null): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'dd.MM.yyyy HH:mm');
  } catch {
    return iso;
  }
}

export default function BuchungAbsagenPage() {
  const [step, setStep] = useState(1);
  const flow = useBuchungAbsagenFlow({
    steps: { buchungen: 1 },
    items: {
      buchungen: (b, ctx) => ({
        id: b.id,
        title: fieldText(b, 'nachname') || tx('Ohne Namen'),
        subtitle: [ctx.ref('raum'), `${shortDate(fieldDate(b, 'beginn'))} – ${shortDate(fieldDate(b, 'ende'))}`, fieldText(b, 'anlass')]
          .filter(Boolean)
          .join(' · '),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Buchung absagen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine gebuchte Buchung absagen, damit der Zeitraum wieder frei ist.'),
        needs: [tx('Name oder Anlass der Buchung')],
      }}
    >
      <WizardStep label={tx('Buchung')} description={tx('Welche gebuchte Buchung soll abgesagt werden?')}>
        <EntitySelectStep
          {...flow.picks.buchungen.select}
          {...flow.pick('buchungen')}
          searchPlaceholder={tx('Nachname oder Anlass …')}
          emptyText={tx('Es gibt keine gebuchte Buchung, die du absagen kannst.')}
        />
      </WizardStep>
      <WizardStep label={tx('Prüfen')} description={tx('Prüfe die Buchung und sage sie dann ab.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'buchungsstatus', label: tx('Neuer Status'), value: tx('Abgesagt') }]}
            whatHappensNext={tx('Die Buchung wird als abgesagt markiert und der Zeitraum ist wieder frei.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo ? { ...flow.undo, label: tx('Absage zurücknehmen') } : undefined}
          next={[
            { label: tx('Weitere Buchung absagen'), onClick: () => flow.reset() },
            { label: tx('Buchung anlegen'), href: '#/intents/buchung-anlegen' },
            { label: tx('Zahlung verbuchen'), href: '#/intents/zahlung-verbuchen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}

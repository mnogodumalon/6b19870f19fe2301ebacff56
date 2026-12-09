/**
 * Buchung anlegen — 5-Schritt-Wizard für Raumbuchungen (z. B. nach einem Anruf).
 * Steps: 1) Raum auswählen → 2) Beginn und Ende → 3) Mietdauer → 4) Mieterdaten → 5) Mietpreis prüfen & speichern.
 * Reads: raeume (Auswahl, Stundensatz), buchungen (Überschneidungs-Check im Hook). Writes: buchungen (über useBuchungAnlegenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useEffect, useState } from 'react';
import { differenceInMinutes, parseISO } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldNumber } from '@/lib/journey';
import { useBuchungAnlegenFlow } from '@/lib/journey/flows/BuchungAnlegen';
import { formatCurrency } from '@/lib/formatters';
import { tx } from '@/i18n';

export default function BuchungAnlegenPage() {
  const [step, setStep] = useState(1);
  const flow = useBuchungAnlegenFlow({
    steps: {
      raum: 1, beginn: 2, ende: 2, mietdauer_stunden: 3,
      vorname: 4, nachname: 4, verein: 4, verein_webseite: 4, email: 4, telefon: 4, anlass: 4,
    },
    items: {
      raum: r => ({
        id: r.id,
        title: fieldText(r, 'bezeichnung'),
        subtitle: tx`${fieldNumber(r, 'groesse_qm') ?? '?'} m² · ${formatCurrency(fieldNumber(r, 'stundensatz') ?? 0)} pro Stunde`,
      }),
    },
  });

  const form = flow.forms.buchungen;
  const beginn = form.get('beginn') as string | null | undefined;
  const ende = form.get('ende') as string | null | undefined;

  // Mietdauer als Vorschlag aus Beginn und Ende (nie über getippte Werte)
  useEffect(() => {
    if (!beginn || !ende) return;
    const minutes = differenceInMinutes(parseISO(ende), parseISO(beginn));
    if (Number.isFinite(minutes) && minutes > 0) {
      form.prefill('mietdauer_stunden', Math.round((minutes / 60) * 100) / 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beginn, ende]);

  const raumId = form.get('raum') as string | null | undefined;
  const raum = raumId ? flow.picks.raum.recordOf(raumId) : undefined;
  const stundensatz = raum ? fieldNumber(raum, 'stundensatz') : null;
  const dauerRaw = form.get('mietdauer_stunden');
  const dauer = dauerRaw === '' || dauerRaw == null ? null : Number(dauerRaw);
  const preis = stundensatz != null && dauer != null && Number.isFinite(dauer) ? stundensatz * dauer : null;

  return (
    <IntentWizardShell
      title={tx('Buchung anlegen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine Raumbuchung mit Zeitraum, Mieterdaten und Mietpreis erfassen.'),
        needs: [tx('Raum und Zeitraum'), tx('Name, E-Mail und Telefon des Mieters'), tx('Anlass der Buchung')],
      }}
    >
      <WizardStep label={tx('Raum')} description={tx('Welchen Raum möchte der Mieter buchen?')}>
        <EntitySelectStep
          {...flow.picks.raum.select}
          {...flow.pick('raum')}
          searchPlaceholder={tx('Raum suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Zeitraum')} description={tx('Wann beginnt und wann endet die Buchung?')} needs={['raum']}>
        <div className="space-y-4">
          <Bound form={form} name="beginn" />
          <Bound form={form} name="ende" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Mietdauer')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Mietdauer')} description={tx('Wie viele Stunden wird der Raum gemietet?')} needs={['beginn', 'ende']}>
        <div className="space-y-4">
          <Bound form={form} name="mietdauer_stunden" hint={tx('Vorschlag aus Beginn und Ende — du kannst ihn anpassen.')} />
          {stundensatz != null && (
            <div className="rounded-2xl border border-border bg-card p-4 overflow-hidden">
              <p className="text-sm text-muted-foreground">{tx('Voraussichtlicher Mietpreis')}</p>
              <p className="text-2xl font-semibold text-foreground truncate">
                {preis != null ? formatCurrency(preis) : '—'}
              </p>
              <p className="text-xs text-muted-foreground">
                {tx`Stundensatz ${formatCurrency(stundensatz)}`}
              </p>
            </div>
          )}
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Mieterdaten')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Mieter')} description={tx('Wer bucht den Raum und wie ist er erreichbar?')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Bound form={form} name="vorname" />
            <Bound form={form} name="nachname" />
          </div>
          <Bound form={form} name="verein" />
          <Bound form={form} name="verein_webseite" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Bound form={form} name="email" />
            <Bound form={form} name="telefon" />
          </div>
          <Bound form={form} name="anlass" rows={3} />
          <StepNav
            onBack={() => setStep(3)}
            onNext={() => flow.validateStep(4)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Mietpreis und Angaben prüfen, dann speichern.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[
              {
                key: 'mietpreis',
                label: tx('Mietpreis (Stundensatz mal Dauer)'),
                value: preis != null ? formatCurrency(preis) : '—',
              },
              { key: 'buchungsstatus', label: tx('Buchungsstatus'), value: tx('Gebucht') },
              { key: 'zahlstatus', label: tx('Zahlung'), value: tx('Offen') },
            ]}
            whatHappensNext={tx('Die Buchung ist sofort im Belegungsplan; die Zahlung kannst du danach verbuchen.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Sobald der Mieter gezahlt hat, verbuchst du die Zahlung.')}
          next={[
            { label: tx('Zahlung verbuchen'), href: '#/intents/zahlung-verbuchen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}

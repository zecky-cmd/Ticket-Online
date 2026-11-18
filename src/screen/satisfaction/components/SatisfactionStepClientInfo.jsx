import { User, Phone, Mail, Send, Check } from 'lucide-react';
import StepActions from '../../../globalComponents/ui/StepActions';
import FormField from '../../../globalComponents/ui/FormField';

/**
 * Étape 4 : Vos coordonnées
 * - Nom / Prénoms : optionnels (mention explicite)
 * - Téléphone OU Email : au moins un requis pour valider
 * - Case à cocher RGPD obligatoire
 */
export default function SatisfactionStepClientInfo({
  clientInfo,
  setClientInfo,
  isSubmitting,
  onFinish,
  onBack,
  theme,
  hideActions = false,
  consentChecked = false,
  setConsentChecked,
}) {
  const primaryColor = theme?.colors?.primary || '#008056';

  const update = (/** @type {string} */ key) => (/** @type {React.ChangeEvent<HTMLInputElement>} */ e) => {
    setClientInfo((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const hasContact = Boolean(clientInfo.tel?.trim() || clientInfo.email?.trim());
  const canSubmit = hasContact && consentChecked;

  const fieldClass = 'pr-3 min-h-[48px] bg-white rounded-xl border-slate-200 focus:border-primary-500';

  return (
    <div className="h-full w-full flex flex-col justify-center items-center overflow-hidden select-none px-2 my-auto">
      <div className="w-full max-w-xl mx-auto flex flex-col items-center space-y-5 sm:space-y-6">
        {/* ── 1. En-tête ── */}
        <div className="text-center shrink-0">
          <h3 className="text-base sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            Souhaitez-vous être recontacté ?
          </h3>
          <div className="h-8 sm:h-9" aria-hidden="true" />
        </div>

        {/* ── 2. Formulaire ── */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Nom — optionnel */}
          <FormField
            id="sat-nom"
            label="Nom"
            hint="(optionnel)"
            icon={User}
            placeholder="Ex: Bamba"
            value={clientInfo.nom}
            onChange={update('nom')}
            className={fieldClass}
          />

          {/* Prénoms — optionnel */}
          <FormField
            id="sat-prenoms"
            label="Prénoms"
            hint="(optionnel)"
            icon={User}
            placeholder="Ex: Ali"
            value={clientInfo.prenoms}
            onChange={update('prenoms')}
            className={fieldClass}
          />

          {/* Téléphone — au moins un requis */}
          <FormField
            id="sat-tel"
            label="Téléphone"
            hint="(téléphone ou email requis)"
            icon={Phone}
            type="tel"
            placeholder="Ex: 0101010101"
            value={clientInfo.tel}
            onChange={update('tel')}
            className={fieldClass}
          />

          {/* Email — au moins un requis */}
          <FormField
            id="sat-email"
            label="Email"
            hint="(téléphone ou email requis)"
            icon={Mail}
            type="email"
            placeholder="Ex: alibamba@exemple.com"
            value={clientInfo.email}
            onChange={update('email')}
            className={fieldClass}
          />
        </div>

        {/* ── 3. Case à cocher RGPD ── */}
        {setConsentChecked && (
          <label
            className={`w-full flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all duration-150 select-none ${
              consentChecked
                ? 'bg-emerald-50/60 border-emerald-200'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="relative shrink-0 mt-0.5">
              <input
                type="checkbox"
                className="sr-only"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
              />
              <div
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-150 ${
                  consentChecked ? 'border-transparent' : 'border-slate-300 bg-white'
                }`}
                style={consentChecked ? { backgroundColor: primaryColor, borderColor: primaryColor } : {}}
              >
                {consentChecked && <Check className="w-3 h-3 text-white stroke-[3]" />}
              </div>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
              J'accepte que mes données personnelles soient collectées et traitées par{' '}
              <span className="font-semibold text-slate-800">BNI</span> pour répondre à ma demande,
              conformément à la{' '}
              <a
                href="#"
                onClick={(e) => e.stopPropagation()}
                className="font-semibold underline underline-offset-2"
                style={{ color: primaryColor }}
              >
                politique de confidentialité
              </a>
              .{' '}
              <span className="text-rose-500 font-bold">*</span>
            </p>
          </label>
        )}
      </div>

      {/* Actions locales (si non gérées par le footer parent) */}
      {!hideActions && (
        <StepActions
          onBack={onBack}
          onNext={() => onFinish(true)}
          nextLabel="Valider mon avis"
          nextIcon={Send}
          isLoading={isSubmitting}
          isNextDisabled={!canSubmit}
          primaryColor={primaryColor}
        />
      )}
    </div>
  );
}

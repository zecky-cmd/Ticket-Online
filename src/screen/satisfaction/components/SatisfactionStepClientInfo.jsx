import { User, Phone, Mail, ArrowLeft, Send, SkipForward, ShieldCheck } from 'lucide-react';
import Button from '../../../globalComponents/ui/Button';
import FormField from '../../../globalComponents/ui/FormField';

/**
 * Étape 4 : Vos coordonnées
 * - Champs optionnels (nom, prénoms, téléphone, email)
 * - Centré au milieu de la carte blanche
 * - Zéro scroll
 */
export default function SatisfactionStepClientInfo({
  clientInfo,
  setClientInfo,
  isSubmitting,
  onFinish,
  onBack,
  theme,
  hideActions = false,
}) {
  const update = (/** @type {string} */ key) => (/** @type {React.ChangeEvent<HTMLInputElement>} */ e) => {
    setClientInfo((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const fieldClass = 'pr-3 min-h-[48px] bg-white rounded-xl border-slate-200 focus:border-primary-500';

  return (
    <div className="h-full w-full flex flex-col justify-center items-center overflow-hidden select-none px-2 my-auto">
      <div className="w-full max-w-xl mx-auto flex flex-col items-center space-y-5 sm:space-y-6">
        {/* ── 1. En-tête centré ── */}
        <div className="text-center shrink-0">
          <h3 className="text-base sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            Souhaitez-vous être recontacté ?
          </h3>
          {/* Espace préservé sans le sous-titre */}
          <div className="h-8 sm:h-9" aria-hidden="true" />
        </div>

        {/* ── 2. Formulaire des coordonnées en grille 2 colonnes ── */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <FormField
            id="sat-nom"
            label="Nom"
            icon={User}
            placeholder="Ex: Bamba"
            value={clientInfo.nom}
            onChange={update('nom')}
            className={fieldClass}
          />

          <FormField
            id="sat-prenoms"
            label="Prénoms"
            icon={User}
            placeholder="Ex: Ali"
            value={clientInfo.prenoms}
            onChange={update('prenoms')}
            className={fieldClass}
          />

          <FormField
            id="sat-tel"
            label="Téléphone"
            icon={Phone}
            type="tel"
            placeholder="Ex: 0101010101"
            value={clientInfo.tel}
            onChange={update('tel')}
            className={fieldClass}
          />

          <FormField
            id="sat-email"
            label="Email"
            icon={Mail}
            type="email"
            placeholder="Ex: alibamba@exemple.com"
            value={clientInfo.email}
            onChange={update('email')}
            className={fieldClass}
          />
        </div>

        {/* ── 3. Mention de confidentialité rassurante ── */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Vos données restent strictement confidentielles et sécurisées</span>
        </div>
      </div>

      {/* Actions de secours (si non gérées par le footer parent) */}
      {!hideActions && (
        <div className="flex items-center gap-3 pt-4 w-full max-w-xl mx-auto shrink-0 flex-wrap sm:flex-nowrap">
          <Button
            type="button"
            size="md"
            variant="secondary"
            iconStart={ArrowLeft}
            onClick={onBack}
            disabled={isSubmitting}
            className="font-bold text-xs cursor-pointer px-4"
          >
            Retour
          </Button>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              size="md"
              variant="secondary"
              iconStart={SkipForward}
              onClick={() => onFinish(false)}
              disabled={isSubmitting}
              className="font-bold text-xs cursor-pointer px-4"
            >
              Passer et terminer
            </Button>
            <Button
              type="button"
              size="md"
              variant="primary"
              primaryColor={theme?.colors?.primary || '#008056'}
              iconEnd={Send}
              onClick={() => onFinish(true)}
              disabled={isSubmitting}
              className="font-bold text-xs cursor-pointer px-6"
            >
              {isSubmitting ? 'Envoi…' : 'Valider mon avis'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

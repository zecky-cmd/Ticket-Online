import { useState } from 'react';
import { User, Phone, Mail, CreditCard, Ticket, Check, Sparkles, ShieldCheck, RefreshCw } from 'lucide-react';
import StepActions from '../../../globalComponents/ui/StepActions';
import FormField from '../../../globalComponents/ui/FormField';

/**
 * Étape 5 : Vos infos personnelles et récapitulatif avant génération du ticket
 * Intègre la question client/nouveau client et le numéro de compte conditionnel (nplan.md)
 * 
 * @param {Object} props
 * @param {string} props.lastName
 * @param {(name: string) => void} props.setLastName
 * @param {string} props.firstName
 * @param {(name: string) => void} props.setFirstName
 * @param {string} props.phoneNumber
 * @param {(phone: string) => void} props.setPhoneNumber
 * @param {string} props.email
 * @param {(email: string) => void} props.setEmail
 * @param {boolean} props.isClient
 * @param {(isClient: boolean) => void} props.setIsClient
 * @param {string} props.accountNumber
 * @param {(acc: string) => void} props.setAccountNumber
 * @param {any} props.agency
 * @param {any} props.service
 * @param {any} props.prestation
 * @param {any} [props.gestionnaire]
 * @param {string} props.timeslotText
 * @param {boolean} props.isSubmitting
 * @param {(e: any) => void} props.onSubmit
 * @param {() => void} props.onBack
 * @param {any} [props.theme]
 * @param {any} [props.captcha] - Challenge { token, image, instructions… }
 * @param {boolean} [props.captchaLoading]
 * @param {string} [props.captchaError]
 * @param {string} [props.captchaAnswer]
 * @param {(value: string) => void} [props.setCaptchaAnswer]
 * @param {() => void} [props.onRefreshCaptcha]
 */
export default function StepCustomerInfo({
  lastName,
  setLastName,
  firstName,
  setFirstName,
  phoneNumber,
  setPhoneNumber,
  email,
  setEmail,
  isClient = null,
  setIsClient,
  accountNumber,
  setAccountNumber,
  isSubmitting,
  onSubmit,
  onBack,
  theme,
  hideActions = false,
  consentChecked: consentCheckedProp,
  setConsentChecked: setConsentCheckedProp,
  captcha = null,
  captchaLoading = false,
  captchaError = '',
  captchaAnswer = '',
  setCaptchaAnswer,
  onRefreshCaptcha,
}) {
  const primaryColor = theme?.colors?.primary || '#008056';
  const fieldClass = 'pr-3 min-h-[48px] bg-white';

  // Si le parent gère le consentement (hideActions=true), on utilise ses props,
  // sinon on gère localement (cas autonome)
  const [localConsent, setLocalConsent] = useState(false);
  const consentChecked = consentCheckedProp !== undefined ? consentCheckedProp : localConsent;
  const setConsentChecked = setConsentCheckedProp ?? setLocalConsent;

  return (
    <form onSubmit={onSubmit} className="space-y-4 animate-in fade-in-50 duration-200">
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          3. Renseignez vos coordonnées
        </label>
      </div>

      {/* ─── Question Statut Client : Style d'origine conservé ─── */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
        <label className="block text-xs font-extrabold text-slate-800">
          Êtes-vous déjà client de la banque ? <span className="text-rose-500">*</span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIsClient(true)}
            className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              isClient === true
                ? 'text-white shadow-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/80'
            }`}
            style={{
              backgroundColor: isClient === true ? primaryColor : undefined,
              borderColor: isClient === true ? primaryColor : undefined,
            }}
          >
            {isClient === true && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            <span>Oui, je suis client</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsClient(false);
              setAccountNumber('');
            }}
            className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              isClient === false
                ? 'text-white shadow-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100/80'
            }`}
            style={{
              backgroundColor: isClient === false ? primaryColor : undefined,
              borderColor: isClient === false ? primaryColor : undefined,
            }}
          >
            {isClient === false && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            <span>Non, je ne suis pas client </span>
          </button>
        </div>

        {/* Champ conditionnel : Numéro de compte bancaire si Oui */}
        {isClient === true && (
          <div className="pt-2 animate-in fade-in-50 duration-150">
            <FormField
              id="account-number-input"
              label="Numéro de compte bancaire"
              required={isClient}
              icon={CreditCard}
              placeholder="ex: CI092 01001 001234567890 12"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="pr-4 min-h-[46px] bg-white"
            />
            <p className="text-[10px] text-slate-400 mt-1 pl-1">
              Permet au conseiller de préparer votre dossier avant votre arrivée.
            </p>
          </div>
        )}

        {/* Message de bienvenue si Non */}
        {isClient === false && (
          <div
            className="pt-1 flex items-center gap-1.5 text-[11px] font-medium animate-in fade-in-50 duration-150"
            style={{ color: primaryColor }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Bienvenue ! Vos démarches d'ouverture et d'orientation seront facilitées.</span>
          </div>
        )}

        {/* Indication si pas encore répondu */}
        {isClient === null && (
          <p className="text-[11px] text-slate-400 text-center pt-1">
            Sélectionnez une option ci-dessus pour afficher le formulaire de coordonnées.
          </p>
        )}
      </div>

      {/* ─── Formulaire de coordonnées : Style épuré validé ─── */}
      {isClient !== null && (
        <div className="space-y-4 animate-in fade-in-50 duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField
              id="last-name-input"
              label="Nom"
              // required
              icon={User}
              placeholder="Ex: Bamba"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={fieldClass}
            />

            <FormField
              id="first-name-input"
              label="Prénoms"
              required
              icon={User}
              placeholder="Ex: Ali"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className={fieldClass}
            />

            <FormField
              id="phone-number-input"
              label="Téléphone"
              hint="(WhatsApp - Réception du ticket)"
              required
              icon={Phone}
              type="tel"
              placeholder="Ex: 0101010101"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className={fieldClass}
            />

            <FormField
              id="email-input"
              label="Email"
              hint="(Reçu par e-mail)"
              icon={Mail}
              type="email"
              placeholder="Ex: alibamba@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </div>

          {/* ─── Case à cocher consentement RGPD ─── */}
          <label
            className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all duration-150 select-none ${
              consentChecked
                ? 'bg-emerald-50/60 border-emerald-200'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            {/* Checkbox custom */}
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

            {/* Texte */}
            <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
         J'accepte que mes données personnelles soient transmises aux partenaires concernés dans le cadre du traitement de ma demande.
              <span className="text-rose-500 font-bold">*</span>
            </p>
          </label>

          {/* ─── Vérification anti-robot (CAPTCHA) ─── */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Vérification anti-robot <span className="text-rose-500">*</span>
              </span>
              <button
                type="button"
                onClick={onRefreshCaptcha}
                disabled={captchaLoading}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                title="Charger un nouveau code"
              >
                <RefreshCw className={`w-3 h-3 ${captchaLoading ? 'animate-spin' : ''}`} />
                <span>Rafraîchir</span>
              </button>
            </div>

            {captcha?.image ? (
              <div className="flex items-center gap-3 flex-wrap">
                <img
                  src={captcha.image}
                  alt="Code de sécurité anti-robot"
                  className="h-14 sm:h-16 rounded-lg border border-slate-200 bg-white shadow-2xs select-none"
                />
                <div className="flex-1 min-w-[180px]">
                  <FormField
                    id="captcha-answer-input"
                    label="Code affiché"
                    hint="(sensible à la casse)"
                    required
                    icon={ShieldCheck}
                    placeholder="Ex: u4Us8"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer?.(e.target.value)}
                    className="pr-3 min-h-[44px] bg-white tracking-wider font-semibold text-base"
                  />
                </div>
              </div>
            ) : captchaLoading ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Chargement du code de sécurité…</span>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 py-1">
                {captchaError || 'Code de sécurité indisponible pour le moment.'}
              </p>
            )}

            {captcha?.image && captcha?.instructions && (
              <p className="text-[10px] text-slate-400">{captcha.instructions}</p>
            )}
            {captcha?.image && captchaError && (
              <p className="text-[11px] text-rose-600 font-medium">{captchaError}</p>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      {!hideActions && (
        <StepActions
          onBack={onBack}
          isSubmit
          nextLabel={isSubmitting ? 'Génération en cours...' : 'Valider et Obtenir le Ticket'}
          nextIcon={Ticket}
          isLoading={isSubmitting}
          isNextDisabled={isClient === null || !consentChecked}
          primaryColor={primaryColor}
        />
      )}
    </form>
  );
}

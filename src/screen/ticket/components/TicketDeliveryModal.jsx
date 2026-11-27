import { useState, useEffect } from 'react';
import {
  X,
  Phone,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Send,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

/**
 * Formate la date au format lisible français (ex: "Mardi 24 novembre 2026")
 */
function formatReadableDate(isoString) {
  if (!isoString) return '';
  const [y, m, d] = isoString.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const formatted = date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/**
 * Modal Hub de Réception du E-Ticket + Vérification anti-robot (CAPTCHA)
 *
 * Insiste sur l'importance de renseigner un vrai numéro WhatsApp et email,
 * et place le CAPTCHA juste avant l'envoi définitif pour éviter toute expiration.
 */
export default function TicketDeliveryModal({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting = false,
  errorMessage = '',
  phoneNumber = '',
  email = '',
  agencyName = '',
  selectedDate = '',
  selectedTime = '',
  isGestionnaire = false,
  theme,
  captcha = null,
  captchaLoading = false,
  captchaError = '',
  captchaAnswer = '',
  setCaptchaAnswer,
  onRefreshCaptcha,
}) {
  const primaryColor = theme?.colors?.primary || '#008056';

  // États locaux éditables dans la modal
  const [localPhone, setLocalPhone] = useState(phoneNumber);
  const [localEmail, setLocalEmail] = useState(email);
  const [phoneError, setPhoneError] = useState('');
  const [localCaptchaError, setLocalCaptchaError] = useState('');

  // Synchronisation lors de l'ouverture
  useEffect(() => {
    if (isOpen) {
      setLocalPhone(phoneNumber);
      setLocalEmail(email);
      setPhoneError('');
      setLocalCaptchaError('');
    }
  }, [isOpen, phoneNumber, email]);

  if (!isOpen) return null;

  const handlePhoneChange = (val) => {
    setLocalPhone(val);
    if (phoneError) setPhoneError('');
  };

  const handleCaptchaChange = (val) => {
    setCaptchaAnswer?.(val);
    if (localCaptchaError) setLocalCaptchaError('');
  };

  const handleValidate = (e) => {
    e?.preventDefault();
    const cleanPhone = localPhone.trim();
    if (!cleanPhone) {
      setPhoneError('Le numéro WhatsApp est obligatoire pour la livraison du ticket.');
      return;
    }
    // Détection d'un numéro manifestement bidon (ex: moins de 8 chiffres)
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (digitsOnly.length < 8) {
      setPhoneError('Veuillez renseigner un numéro de téléphone valide.');
      return;
    }

    if (captcha?.token && !captchaAnswer.trim()) {
      setLocalCaptchaError('Veuillez recopier le code de sécurité affiché.');
      return;
    }

    onConfirm({
      phoneNumber: cleanPhone,
      email: localEmail.trim(),
    });
  };

  const readableDate = formatReadableDate(selectedDate);
  const isConfirmDisabled =
    isSubmitting || Boolean(captcha?.token && !captchaAnswer.trim());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <form
        onSubmit={handleValidate}
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* ── EN-TÊTE DE LA MODAL ── */}
        <div className="relative px-5 pt-5 pb-3 border-b border-slate-100 bg-linear-to-b from-slate-50/80 to-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-9 h-9 rounded-2xl flex items-center justify-center text-white shadow-xs"
                style={{ backgroundColor: primaryColor }}
              >
                <Send className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">
                  Où envoyer votre e-Ticket ?
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Validation des canaux de notification officielle
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Récapitulatif compact du créneau */}
          <div className="mt-3 py-1.5 px-3 rounded-xl bg-slate-100/90 text-slate-700 text-xs flex flex-wrap items-center justify-between gap-1 font-semibold">
            <span className="flex items-center gap-1.5 text-slate-900">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
              {agencyName || 'Agence BNI'}
            </span>
            <span className="text-slate-500 text-[11px]">
              {readableDate} à <strong className="text-slate-900">{selectedTime}</strong>
            </span>
          </div>
        </div>

        {/* ── CORPS DE LA MODAL ── */}
        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto max-h-[75vh]">
          {/* Message de sensibilisation fort anti-fausses informations */}
          <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-amber-900 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="leading-snug">
              <p className="font-extrabold text-[12px] text-amber-950">
                Coordonnées indispensables pour accéder à l'agence
              </p>
              <p className="text-[11px] text-amber-800/90 mt-0.5">
                {isGestionnaire
                  ? 'Votre numéro de ticket, votre QR code et la confirmation de votre conseiller seront transmis exclusivement sur ces canaux.'
                  : "Votre QR code d'accès et vos alertes de position en file d'attente seront transmis exclusivement sur ces canaux."}
              </p>
            </div>
          </div>

          {/* Canal 1 : WhatsApp (Prioritaire) */}
          <div className="p-3.5 rounded-2xl border-2 border-emerald-500/30 bg-emerald-50/20 space-y-2 relative transition-all">
            <div className="flex items-center justify-between">
              <label
                htmlFor="modal-phone-input"
                className="text-xs font-black text-slate-900 flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Numéro WhatsApp
                <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-200">
                Canal Prioritaire
              </span>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4 h-4 text-emerald-600" />
              </div>
              <input
                id="modal-phone-input"
                type="tel"
                value={localPhone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="Ex: 0101010101 ou +225 07..."
                disabled={isSubmitting}
                className={`w-full h-11 pl-9 pr-3 rounded-xl bg-white border text-xs sm:text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 transition-all ${
                  phoneError ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
                }`}
              />
            </div>
            {phoneError && (
              <p className="text-[11px] font-bold text-rose-600 pl-1">{phoneError}</p>
            )}
            <p className="text-[10px] text-slate-500 flex items-center gap-1 pl-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
              {isGestionnaire
                ? 'Réception du numéro de ticket et du QR Code dès confirmation par le conseiller.'
                : 'Réception instantanée du QR Code et notifications en temps réel de votre passage.'}
            </p>
          </div>

          {/* Canal 2 : Email (Confirmation & Archivage) */}
          <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="modal-email-input"
                className="text-xs font-bold text-slate-800 flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                Adresse Email
              </label>
              <span className="text-[10px] font-medium text-slate-400">Pour votre reçu PDF</span>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4 text-slate-400" />
              </div>
              <input
                id="modal-email-input"
                type="email"
                value={localEmail}
                onChange={(e) => setLocalEmail(e.target.value)}
                placeholder="Ex: exemple@email.com"
                disabled={isSubmitting}
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* ── VÉRIFICATION ANTI-ROBOT (CAPTCHA) ── */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Vérification anti-robot <span className="text-rose-500">*</span>
              </span>
              <button
                type="button"
                onClick={onRefreshCaptcha}
                disabled={captchaLoading || isSubmitting}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
                  className="h-12 sm:h-14 rounded-lg border border-slate-200 bg-white shadow-2xs select-none"
                />
                <div className="flex-1 min-w-[160px]">
                  <label
                    htmlFor="modal-captcha-input"
                    className="block text-[11px] font-bold text-slate-700 mb-1"
                  >
                    Code affiché <span className="text-rose-500">*</span>{' '}
                    <span className="font-normal text-slate-400">(sensible à la casse)</span>
                  </label>
                  <input
                    id="modal-captcha-input"
                    type="text"
                    placeholder="Ex: u4Us8"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={captchaAnswer}
                    onChange={(e) => handleCaptchaChange(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm font-semibold tracking-wider text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            ) : captchaLoading ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 py-1.5">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Chargement du code de sécurité…</span>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 py-1">
                {captchaError || 'Code de sécurité indisponible pour le moment.'}
              </p>
            )}

            {localCaptchaError && (
              <p className="text-[11px] font-bold text-rose-600">{localCaptchaError}</p>
            )}
            {captcha?.image && captchaError && (
              <p className="text-[11px] text-rose-600 font-medium">{captchaError}</p>
            )}
          </div>

          {/* Message d'erreur éventuel de l'API */}
          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* ── PIED DE LA MODAL / BOUTONS D'ACTION ── */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            Modifier mes infos
          </button>

          <button
            type="submit"
            disabled={isConfirmDisabled}
            className="px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-black shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
            style={{ backgroundColor: isConfirmDisabled ? '#94a3b8' : primaryColor }}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Validation en cours…</span>
              </>
            ) : (
              <>
                <span>Confirmer et recevoir</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

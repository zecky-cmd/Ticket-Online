import { useState, useEffect } from 'react';
import { CheckCircle2, Mail, MessageSquare, Clock } from 'lucide-react';
import Button from '../../../components/Button';
import { DEFAULT_PRIMARY_COLOR } from '../../../theme/themes';

/**
 * Confirmation de la demande de rendez-vous.
 *
 * - Prestation caisse : ticket et QR code envoyés immédiatement.
 * - Prestation gestionnaire : demande en attente de confirmation du conseiller
 *   avant l'envoi du numéro de ticket et du QR code.
 *
 * La modale se ferme automatiquement après quelques secondes (compte à rebours),
 * tout comme l'écran de satisfaction.
 *
 * @param {Object} props
 * @param {any} [props.ticket] - Données de la demande (email, phoneNumber…)
 * @param {boolean} [props.isGestionnaire] - Indique si la prestation nécessite une confirmation de gestionnaire
 * @param {any} [props.theme]
 * @param {() => void} props.onDone
 */
export default function TicketReceipt({ ticket, isGestionnaire: isGestionnaireProp, theme, onDone }) {
  const primaryColor = theme?.colors?.primary || DEFAULT_PRIMARY_COLOR;
  const email = ticket?.email || '';
  const phoneNumber = ticket?.phoneNumber || '';
  const isGestionnaire =
    isGestionnaireProp !== undefined ? isGestionnaireProp : Boolean(ticket?.gestionnaireLabel);

  // Compte à rebours de fermeture automatique (comme satisfaction)
  const [secondsLeft, setSecondsLeft] = useState(6);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    const timeout = setTimeout(() => {
      onDone?.();
    }, 6000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [onDone]);

  return (
    <div className="h-full flex flex-col items-center justify-center text-center gap-5 sm:gap-6 px-2 py-6 animate-in zoom-in-95 duration-200">
      {/* Icône de confirmation */}
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center shadow-md shrink-0"
        style={{ backgroundColor: `${primaryColor}15` }}
      >
        <CheckCircle2 className="w-11 h-11" style={{ color: primaryColor }} />
      </div>

      {/* Message de remerciement */}
      <div className="space-y-2.5 max-w-md">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Merci, votre demande est bien enregistrée !
        </h2>

        {isGestionnaire ? (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
              <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>En attente de confirmation du gestionnaire</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Dès validation par votre conseiller, votre numéro de ticket et votre QR code vous seront envoyés :
            </p>

            <div className="text-xs sm:text-sm text-slate-600 leading-relaxed space-y-1">
              {phoneNumber ? (
                <p className="flex items-center justify-center gap-1.5 text-slate-800 font-medium">
                  <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Sur WhatsApp au <b className="text-slate-950 font-bold">{phoneNumber}</b>
                  </span>
                </p>
              ) : null}

              {email ? (
                <p className="flex items-center justify-center gap-1.5 text-slate-600">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>
                    Par e-mail à <b className="text-slate-900 break-all font-semibold">{email}</b>
                  </span>
                </p>
              ) : null}
            </div>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
              <span>Vous recevrez votre QR code à présenter à l'agence dès confirmation du rendez-vous.</span>
            </p>
          </>
        ) : (
          <>
            <div className="text-xs sm:text-sm text-slate-600 leading-relaxed space-y-1">
              {phoneNumber ? (
                <p className="flex items-center justify-center gap-1.5 text-slate-800 font-medium">
                  <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Ticket &amp; QR code envoyés sur WhatsApp au{' '}
                    <b className="text-slate-950 font-bold">{phoneNumber}</b>.
                  </span>
                </p>
              ) : null}

              {email ? (
                <p className="flex items-center justify-center gap-1.5 text-slate-600">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>
                    Confirmation transmise à{' '}
                    <b className="text-slate-900 break-all font-semibold">{email}</b>.
                  </span>
                </p>
              ) : null}

              {!phoneNumber && !email && (
                <p>Votre rendez-vous a bien été confirmé.</p>
              )}
            </div>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
              <span>Conservez votre QR code pour le présenter dès votre arrivée à l'agence.</span>
            </p>
          </>
        )}
      </div>

      {/* Fermeture manuelle ou compte à rebours */}
      <div className="pt-2 max-w-xs mx-auto space-y-2.5">
        <Button
          variant="primary"
          size="md"
          primaryColor={primaryColor}
          onClick={onDone}
          className="min-w-[180px] min-h-[48px] font-bold"
        >
          Terminer
        </Button>

        {secondsLeft > 0 && (
          <p className="text-[11px] text-slate-400">
            Fermeture automatique dans <b className="text-slate-600">{secondsLeft}s</b>
          </p>
        )}
      </div>
    </div>
  );
}

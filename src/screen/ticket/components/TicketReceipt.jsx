import { CheckCircle2, Mail } from 'lucide-react';
import Button from '../../../globalComponents/ui/Button';

/**
 * Confirmation de la demande de rendez-vous.
 *
 * Le backend ne renvoie plus le numéro de ticket au frontend :
 * il notifie directement le client par e-mail avec toutes les informations.
 *
 * @param {Object} props
 * @param {any} [props.ticket] - Données de la demande (email du client…)
 * @param {any} [props.theme]
 * @param {() => void} props.onDone
 */
export default function TicketReceipt({ ticket, theme, onDone }) {
  const primaryColor = theme?.colors?.primary || '#008056';
  const email = ticket?.email || '';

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
      <div className="space-y-2 max-w-md">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Merci, votre demande est bien enregistrée !
        </h2>

        <p className="text-sm text-slate-600 leading-relaxed">
          {email ? (
            <>
              Vous allez recevoir un e-mail à{' '}
              <b className="text-slate-900 break-all">{email}</b> contenant toutes les
              informations de votre rendez-vous.
            </>
          ) : (
            <>Vous allez recevoir un e-mail contenant toutes les informations de votre rendez-vous.</>
          )}
        </p>

        <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
          <Mail className="w-3.5 h-3.5 shrink-0" />
          <span>Pensez à vérifier vos spams si vous ne le voyez pas d'ici quelques minutes.</span>
        </p>
      </div>

      {/* Fermeture */}
      <Button
        variant="primary"
        size="md"
        primaryColor={primaryColor}
        onClick={onDone}
        className="min-w-[180px] min-h-[48px] font-bold"
      >
        Terminer
      </Button>
    </div>
  );
}

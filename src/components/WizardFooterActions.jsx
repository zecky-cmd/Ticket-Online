import { Loader2, SkipForward } from 'lucide-react';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/**
 * Barre d'actions de pied de parcours multi-étapes (Ticket, Satisfaction).
 *
 * Gère de façon homogène :
 * - le bouton Retour (optionnel) ;
 * - une action secondaire optionnelle (ex : Passer) ;
 * - l'action principale avec état de chargement, icône et couleur du thème.
 *
 * @param {Object} props
 * @param {() => void} [props.onBack] - Affiche le bouton Retour si fourni
 * @param {() => void} [props.onSkip] - Affiche le bouton Passer si fourni
 * @param {() => void} props.onNext - Action du bouton principal
 * @param {string} [props.backLabel]
 * @param {string} [props.skipLabel]
 * @param {string} [props.nextLabel]
 * @param {string} [props.loadingLabel]
 * @param {any} [props.nextIcon] - Icône React affichée avant le libellé
 * @param {boolean} [props.isLoading]
 * @param {boolean} [props.isNextDisabled]
 * @param {string} [props.primaryColor]
 * @param {string} [props.className]
 */
export default function WizardFooterActions({
  onBack,
  onSkip,
  onNext,
  backLabel = 'Retour',
  skipLabel = 'Passer',
  nextLabel = 'Suivant',
  loadingLabel = 'En cours...',
  nextIcon = null,
  isLoading = false,
  isNextDisabled = false,
  primaryColor = DEFAULT_PRIMARY_COLOR,
  className = '',
}) {
  const isNextBlocked = isNextDisabled || isLoading;

  return (
    <div className={`pt-2 flex items-center justify-end gap-2.5 shrink-0 ${className}`}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs sm:text-sm tracking-tight border border-slate-200/60 shadow-2xs cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {backLabel}
        </button>
      )}

      {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          disabled={isLoading}
          className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-600 font-semibold text-xs sm:text-sm tracking-tight border border-slate-200/60 shadow-2xs cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SkipForward className="w-3.5 h-3.5" />
          <span>{skipLabel}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onNext}
        disabled={isNextBlocked}
        aria-busy={isLoading}
        className={`px-7 py-2.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight text-white shadow-md transition-all flex items-center gap-1.5 select-none ${
          isNextBlocked
            ? 'opacity-50 cursor-not-allowed shadow-none'
            : 'hover:opacity-95 active:scale-[0.98] cursor-pointer'
        }`}
        style={{
          backgroundColor: isNextBlocked ? '#94a3b8' : primaryColor,
        }}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{loadingLabel}</span>
          </>
        ) : (
          <>
            {nextIcon}
            <span>{nextLabel}</span>
          </>
        )}
      </button>
    </div>
  );
}

import { ArrowLeft, SkipForward } from 'lucide-react';
import Button from './Button';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/**
 * Barre d'actions standard des étapes de parcours (Ticket & Satisfaction) :
 * Retour | [Passer] | Action principale (Continuer / Valider).
 *
 * @param {Object} props
 * @param {() => void} [props.onBack] - Action du bouton Retour (masqué si absent)
 * @param {() => void} [props.onSkip] - Action du bouton Passer (masqué si absent)
 * @param {() => void} [props.onNext] - Action du bouton principal
 * @param {string} [props.backLabel]
 * @param {string} [props.skipLabel]
 * @param {string} [props.nextLabel]
 * @param {any} [props.nextIcon] - Icône Lucide (composant) ou élément React
 * @param {boolean} [props.isLoading] - Spinner + désactivation générale
 * @param {boolean} [props.isNextDisabled]
 * @param {boolean} [props.isSubmit] - Bouton principal en type submit (formulaire)
 * @param {string} [props.primaryColor]
 * @param {string} [props.className]
 */
export default function StepActions({
  onBack,
  onSkip,
  onNext,
  backLabel = 'Retour',
  skipLabel = 'Passer',
  nextLabel = 'Continuer',
  nextIcon = null,
  isLoading = false,
  isNextDisabled = false,
  isSubmit = false,
  primaryColor = DEFAULT_PRIMARY_COLOR,
  className = '',
}) {
  return (
    <div className={`flex items-center gap-3 pt-4 w-full shrink-0 flex-wrap sm:flex-nowrap ${className}`}>
      {onBack && (
        <Button
          type="button"
          size="md"
          variant="secondary"
          iconStart={ArrowLeft}
          onClick={onBack}
          disabled={isLoading}
          className="font-bold text-xs cursor-pointer px-4"
        >
          {backLabel}
        </Button>
      )}

      {(onSkip || onNext || isSubmit) && (
        <div className="flex items-center gap-2 ml-auto">
          {onSkip && (
            <Button
              type="button"
              size="md"
              variant="secondary"
              iconStart={SkipForward}
              onClick={onSkip}
              disabled={isLoading}
              className="font-bold text-xs cursor-pointer px-4"
            >
              {skipLabel}
            </Button>
          )}

          {(onNext || isSubmit) && (
            <Button
              type={isSubmit ? 'submit' : 'button'}
              size="md"
              variant="primary"
              primaryColor={primaryColor}
              iconEnd={nextIcon}
              isLoading={isLoading}
              onClick={isSubmit ? undefined : onNext}
              disabled={isNextDisabled || isLoading}
              className="font-bold text-xs cursor-pointer px-6"
            >
              {nextLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

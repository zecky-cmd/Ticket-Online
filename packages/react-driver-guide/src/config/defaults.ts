import type { GuideOptions } from '../types/guide.types';

/** Délai d'attente par défaut (en ms) pour `waitForTarget: true`. */
export const DEFAULT_WAIT_TIMEOUT_MS = 1500;

/**
 * Options par défaut appliquées au moteur Driver.js.
 * Chaque option peut être surchargée via `useDriverGuide({ options })`.
 */
export const DEFAULT_GUIDE_OPTIONS: GuideOptions = {
  showProgress: true,
  animate: true,
  smoothScroll: true,
  allowClose: true,
  stagePadding: 8,
  stageRadius: 16,
  popoverOffset: 14,
  progressText: '{{current}} / {{total}}',
  nextBtnText: 'Suivant',
  prevBtnText: 'Précédent',
  doneBtnText: 'Terminer',
  closeBtnLabel: 'Fermer le guide',
  defaultWaitTimeout: DEFAULT_WAIT_TIMEOUT_MS,
};

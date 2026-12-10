import { Config, Popover, DriveStep, DestroyReason } from 'driver.js';

/**
 * Cible d'une étape : sélecteur CSS, liste de sélecteurs (ex: Desktop + Mobile),
 * élément DOM direct ou fonction de résolution dynamique.
 */
type GuideElementTarget = string | string[] | Element | (() => Element | null | undefined);
/**
 * Configuration de la bulle explicative d'une étape.
 * Les clics Suivant / Précédent sont pilotés par le moteur via `beforeNext` / `beforePrev`
 * afin de garantir le verrouillage des transitions et l'attente asynchrone.
 */
type GuidePopover = Omit<Popover, 'onNextClick' | 'onPrevClick'>;
/**
 * Contexte passé aux callbacks de transition (`beforeNext`, `beforePrev`).
 */
interface GuideTransitionContext {
    step: GuideStep;
    direction: 'next' | 'prev';
    signal: AbortSignal;
}
/**
 * Définition d'une étape du guide utilisateur.
 */
interface GuideStep {
    /** Élément cible à mettre en avant. Si omis, l'étape s'affiche centrée sans cible DOM. */
    element?: GuideElementTarget;
    /** Contenu et placement de la bulle explicative. */
    popover?: GuidePopover;
    /**
     * Attend que la cible devienne disponible et visible avant de passer à cette étape.
     * - `true` : délai par défaut (1500 ms)
     * - `number` : délai maximal personnalisé en millisecondes
     */
    waitForTarget?: boolean | number;
    /**
     * Ignore automatiquement cette étape au démarrage si sa cible statique est absente ou invisible.
     * Ignoré lorsque `waitForTarget` est activé.
     * @default true
     */
    skipIfMissing?: boolean;
    /** Action asynchrone exécutée avant de passer à l'étape suivante (ex: ouvrir une modale). */
    beforeNext?: (context: GuideTransitionContext) => void | Promise<void>;
    /** Action asynchrone exécutée avant de revenir à l'étape précédente. */
    beforePrev?: (context: GuideTransitionContext) => void | Promise<void>;
    /** Délai natif Driver.js ou options d'interaction par étape. */
    disableActiveInteraction?: DriveStep['disableActiveInteraction'];
    allowPageInteraction?: DriveStep['allowPageInteraction'];
    scrollIntoView?: DriveStep['scrollIntoView'];
    focus?: DriveStep['focus'];
    data?: DriveStep['data'];
}
/**
 * Options de personnalisation du moteur Driver.js exposées à l'application consommatrice.
 */
type GuideOptions = Omit<Config, 'steps' | 'onDestroyed' | 'onHighlightStarted'> & {
    /** Délai par défaut (en ms) utilisé lorsque `waitForTarget: true`. @default 1500 */
    defaultWaitTimeout?: number;
};
/**
 * Paramètres du hook `useDriverGuide`.
 */
interface UseDriverGuideOptions {
    /** Liste ordonnée des étapes du guide. */
    steps: GuideStep[];
    /** Options de configuration et personnalisation Driver.js. */
    options?: GuideOptions;
    /** Appelé au démarrage effectif du guide. */
    onStart?: () => void;
    /** Appelé lorsque l'utilisateur termine la dernière étape (bouton Terminer). */
    onComplete?: () => void;
    /** Appelé à toute fermeture du guide (terminé, croix, Échap, clic overlay, destroy). */
    onClose?: (reason?: DestroyReason) => void;
    /** Appelé lorsqu'une transition asynchrone échoue ou qu'une cible attendue n'apparaît pas. */
    onError?: (error: unknown, step: GuideStep) => void;
}
/**
 * Valeur de retour publique du hook `useDriverGuide`.
 */
interface UseDriverGuideReturn {
    /** Démarre le guide (à partir de `stepIndex`, défaut 0). */
    start: (stepIndex?: number) => void;
    /** Ferme et détruit proprement l'instance active. */
    destroy: () => void;
    /** Passe à l'étape suivante en respectant les transitions asynchrones. */
    moveNext: () => void;
    /** Revient à l'étape précédente en respectant les transitions asynchrones. */
    movePrevious: () => void;
    /** Indique de façon réactive si un guide est actuellement actif. */
    isActive: boolean;
}

/**
 * Hook React générique pour piloter un guide interactif basé sur Driver.js.
 *
 * Gère de façon autonome :
 * - le cycle de vie de l'instance Driver.js et l'état réactif `isActive` ;
 * - la résolution multi-cibles Desktop/Mobile via `findVisibleElement` ;
 * - le verrouillage et l'annulation des transitions asynchrones (`beforeNext` / `beforePrev`) ;
 * - le nettoyage complet au démontage du composant hôte.
 */
declare function useDriverGuide({ steps, options, onStart, onComplete, onClose, onError, }: UseDriverGuideOptions): UseDriverGuideReturn;

/** Délai d'attente par défaut (en ms) pour `waitForTarget: true`. */
declare const DEFAULT_WAIT_TIMEOUT_MS = 1500;
/**
 * Options par défaut appliquées au moteur Driver.js.
 * Chaque option peut être surchargée via `useDriverGuide({ options })`.
 */
declare const DEFAULT_GUIDE_OPTIONS: GuideOptions;

/**
 * Promesse de pause simple, annulable via `AbortSignal`.
 */
declare function delay(ms: number, signal?: AbortSignal): Promise<void>;
/**
 * Vérifie si un élément DOM est réellement visible à l'écran
 * (connecté au DOM, non masqué par `display: none` / `visibility: hidden`, dimensions non nulles).
 */
declare function isElementVisible(element: Element | null | undefined): element is Element;
/**
 * Recherche le premier élément DOM correspondant au sélecteur (ou à la liste de sélecteurs)
 * qui soit présent et visible à l'écran.
 */
declare function findVisibleElement(selectors: string | string[]): Element | null;
/**
 * Résout une cible d'étape générique (sélecteur, tableau, Element ou fonction)
 * uniquement si l'élément résolu est visible.
 */
declare function resolveVisibleTarget(target?: GuideElementTarget): Element | null;
/**
 * Attend qu'une cible devienne disponible et visible dans le DOM (via `requestAnimationFrame`),
 * jusqu'à expiration de `timeoutMs` ou annulation via `signal`.
 */
declare function waitForVisibleElement(target: GuideElementTarget, timeoutMs?: number, signal?: AbortSignal): Promise<Element | null>;

export { DEFAULT_GUIDE_OPTIONS, DEFAULT_WAIT_TIMEOUT_MS, type GuideElementTarget, type GuideOptions, type GuidePopover, type GuideStep, type GuideTransitionContext, type UseDriverGuideOptions, type UseDriverGuideReturn, delay, findVisibleElement, isElementVisible, resolveVisibleTarget, useDriverGuide, waitForVisibleElement };

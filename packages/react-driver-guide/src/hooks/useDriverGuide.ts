import { useCallback, useEffect, useRef, useState } from 'react';
import { driver, type Config, type DestroyReason, type DriveStep, type Driver } from 'driver.js';
import { DEFAULT_GUIDE_OPTIONS, DEFAULT_WAIT_TIMEOUT_MS } from '../config/defaults';
import type {
  GuideStep,
  UseDriverGuideOptions,
  UseDriverGuideReturn,
} from '../types/guide.types';
import { resolveVisibleTarget, waitForVisibleElement } from '../utils/dom';

function resolveWaitTimeout(waitForTarget: GuideStep['waitForTarget'], fallbackMs: number): number {
  if (typeof waitForTarget === 'number' && waitForTarget > 0) return waitForTarget;
  return waitForTarget ? fallbackMs : 0;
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
export function useDriverGuide({
  steps,
  options,
  onStart,
  onComplete,
  onClose,
  onError,
}: UseDriverGuideOptions): UseDriverGuideReturn {
  const [isActive, setIsActive] = useState(false);

  const driverRef = useRef<Driver | null>(null);
  const activeStepsRef = useRef<GuideStep[]>([]);
  const transitioningRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  // Conserve toujours les dernières références de props/callbacks sans recréer les callbacks internes
  const latestRef = useRef({
    steps,
    options,
    onStart,
    onComplete,
    onClose,
    onError,
  });

  useEffect(() => {
    latestRef.current = { steps, options, onStart, onComplete, onClose, onError };
  });

  const cancelPendingTransition = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    transitioningRef.current = false;
  }, []);

  const destroy = useCallback(() => {
    cancelPendingTransition();
    const instance = driverRef.current;
    driverRef.current = null;
    activeStepsRef.current = [];
    if (instance?.isActive()) {
      instance.destroy();
    }
    setIsActive(false);
  }, [cancelPendingTransition]);

  // Nettoyage impératif au démontage du composant consommateur
  useEffect(() => destroy, [destroy]);

  /**
   * Exécute une transition (next/prev) avec verrou anti-double-clic,
   * hook asynchrone métier et attente éventuelle de l'élément destination.
   */
  const executeTransition = useCallback(
    async (stepIndex: number, direction: 'next' | 'prev') => {
      const instance = driverRef.current;
      if (!instance || !instance.isActive() || transitioningRef.current) return;

      const stepList = activeStepsRef.current;
      const currentStep = stepList[stepIndex];
      if (!currentStep) return;

      const targetIndex = direction === 'next' ? stepIndex + 1 : stepIndex - 1;
      const targetStep = stepList[targetIndex];
      const hook = direction === 'next' ? currentStep.beforeNext : currentStep.beforePrev;
      const defaultTimeout =
        latestRef.current.options?.defaultWaitTimeout ?? DEFAULT_WAIT_TIMEOUT_MS;
      const waitMs = targetStep ? resolveWaitTimeout(targetStep.waitForTarget, defaultTimeout) : 0;

      // Cas synchrone simple : aucun hook et aucune attente sur la cible suivante
      if (!hook && waitMs === 0) {
        if (direction === 'next') {
          instance.moveNext();
        } else {
          instance.movePrevious();
        }
        return;
      }

      transitioningRef.current = true;
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        if (hook) {
          await hook({ step: currentStep, direction, signal: controller.signal });
        }

        if (controller.signal.aborted || !instance.isActive()) return;

        if (targetStep && targetStep.element && waitMs > 0) {
          const found = await waitForVisibleElement(
            targetStep.element,
            waitMs,
            controller.signal
          );

          if (controller.signal.aborted || !instance.isActive()) return;

          if (!found) {
            latestRef.current.onError?.(
              new Error('La cible de l’étape suivante est restée introuvable ou invisible.'),
              targetStep
            );
            return;
          }
        }

        if (!instance.isActive()) return;
        if (direction === 'next') {
          instance.moveNext();
        } else {
          instance.movePrevious();
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          latestRef.current.onError?.(error, currentStep);
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        transitioningRef.current = false;
      }
    },
    []
  );

  const start = useCallback(
    (stepIndex = 0) => {
      destroy();

      const { steps: configuredSteps, options: userOptions } = latestRef.current;
      const mergedOptions = { ...DEFAULT_GUIDE_OPTIONS, ...userOptions };
      const { defaultWaitTimeout, ...driverConfig } = mergedOptions;
      const fallbackWaitMs = defaultWaitTimeout ?? DEFAULT_WAIT_TIMEOUT_MS;

      // Filtre les étapes dont la cible statique est absente/invisible (sauf si waitForTarget est actif)
      const runnableSteps = configuredSteps.filter((step) => {
        if (!step.element || step.waitForTarget) return true;
        if (step.skipIfMissing === false) return true;
        return Boolean(resolveVisibleTarget(step.element));
      });

      if (runnableSteps.length === 0) return;

      activeStepsRef.current = runnableSteps;

      const driverSteps: DriveStep[] = runnableSteps.map((step, index) => {
        const nextStep = runnableSteps[index + 1];
        const prevStep = runnableSteps[index - 1];
        const needsNextWrapper =
          Boolean(step.beforeNext) || Boolean(nextStep?.waitForTarget);
        const needsPrevWrapper =
          Boolean(step.beforePrev) || Boolean(prevStep?.waitForTarget);
        const waitMs = resolveWaitTimeout(step.waitForTarget, fallbackWaitMs);

        const driveStep: DriveStep = {
          disableActiveInteraction: step.disableActiveInteraction,
          allowPageInteraction: step.allowPageInteraction,
          scrollIntoView: step.scrollIntoView,
          focus: step.focus,
          data: step.data,
          ...(waitMs > 0 ? { waitForElement: waitMs } : {}),
        };

        if (step.element) {
          const target = step.element;
          driveStep.element = () => resolveVisibleTarget(target) || document.body;
        }

        if (step.popover || needsNextWrapper || needsPrevWrapper) {
          driveStep.popover = {
            ...step.popover,
            ...(needsNextWrapper
              ? { onNextClick: () => void executeTransition(index, 'next') }
              : {}),
            ...(needsPrevWrapper
              ? { onPrevClick: () => void executeTransition(index, 'prev') }
              : {}),
          };
        }

        return driveStep;
      });

      const config: Config = {
        ...driverConfig,
        steps: driverSteps,
        onDestroyed: (_el, _step, opts) => {
          cancelPendingTransition();
          // N'efface les refs que s'il s'agit toujours de cette instance (évite les races au redémarrage)
          if (driverRef.current === instance) {
            driverRef.current = null;
            activeStepsRef.current = [];
            setIsActive(false);
          }
          const reason = opts.reason as DestroyReason | undefined;
          if (reason === 'done') {
            latestRef.current.onComplete?.();
          }
          latestRef.current.onClose?.(reason);
        },
      };

      const instance = driver(config);
      driverRef.current = instance;
      setIsActive(true);
      latestRef.current.onStart?.();
      instance.drive(stepIndex);
    },
    [cancelPendingTransition, destroy, executeTransition]
  );

  const moveNext = useCallback(() => {
    const instance = driverRef.current;
    if (!instance || !instance.isActive()) return;
    const currentIndex = instance.getActiveIndex() ?? 0;
    void executeTransition(currentIndex, 'next');
  }, [executeTransition]);

  const movePrevious = useCallback(() => {
    const instance = driverRef.current;
    if (!instance || !instance.isActive()) return;
    const currentIndex = instance.getActiveIndex() ?? 0;
    void executeTransition(currentIndex, 'prev');
  }, [executeTransition]);

  return {
    start,
    destroy,
    moveNext,
    movePrevious,
    isActive,
  };
}

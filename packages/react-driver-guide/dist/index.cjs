"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  DEFAULT_GUIDE_OPTIONS: () => DEFAULT_GUIDE_OPTIONS,
  DEFAULT_WAIT_TIMEOUT_MS: () => DEFAULT_WAIT_TIMEOUT_MS,
  delay: () => delay,
  findVisibleElement: () => findVisibleElement,
  isElementVisible: () => isElementVisible,
  resolveVisibleTarget: () => resolveVisibleTarget,
  useDriverGuide: () => useDriverGuide,
  waitForVisibleElement: () => waitForVisibleElement
});
module.exports = __toCommonJS(index_exports);

// src/hooks/useDriverGuide.ts
var import_react = require("react");
var import_driver = require("driver.js");

// src/config/defaults.ts
var DEFAULT_WAIT_TIMEOUT_MS = 1500;
var DEFAULT_GUIDE_OPTIONS = {
  showProgress: true,
  animate: true,
  smoothScroll: true,
  allowClose: true,
  stagePadding: 8,
  stageRadius: 16,
  popoverOffset: 14,
  progressText: "{{current}} / {{total}}",
  nextBtnText: "Suivant",
  prevBtnText: "Pr\xE9c\xE9dent",
  doneBtnText: "Terminer",
  closeBtnLabel: "Fermer le guide",
  defaultWaitTimeout: DEFAULT_WAIT_TIMEOUT_MS
};

// src/utils/dom.ts
function delay(ms, signal) {
  if (ms <= 0 || signal?.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
function isElementVisible(element) {
  if (!element || !element.isConnected) return false;
  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}
function findVisibleElement(selectors) {
  if (typeof document === "undefined") return null;
  const list = Array.isArray(selectors) ? selectors : [selectors];
  for (const selector of list) {
    if (!selector) continue;
    const candidates = document.querySelectorAll(selector);
    for (const candidate of candidates) {
      if (isElementVisible(candidate)) {
        return candidate;
      }
    }
  }
  return null;
}
function resolveVisibleTarget(target) {
  if (!target || typeof document === "undefined") return null;
  if (typeof target === "function") {
    const el = target();
    return isElementVisible(el) ? el : null;
  }
  if (typeof target === "object" && "nodeType" in target) {
    return isElementVisible(target) ? target : null;
  }
  return findVisibleElement(target);
}
function waitForVisibleElement(target, timeoutMs = 1500, signal) {
  if (signal?.aborted) return Promise.resolve(null);
  const immediate = resolveVisibleTarget(target);
  if (immediate) return Promise.resolve(immediate);
  return new Promise((resolve) => {
    const start = performance.now();
    let rafId = 0;
    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      signal?.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      cleanup();
      resolve(null);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    const check = () => {
      if (signal?.aborted) {
        cleanup();
        resolve(null);
        return;
      }
      const found = resolveVisibleTarget(target);
      if (found) {
        cleanup();
        resolve(found);
        return;
      }
      if (performance.now() - start >= timeoutMs) {
        cleanup();
        resolve(null);
        return;
      }
      rafId = requestAnimationFrame(check);
    };
    rafId = requestAnimationFrame(check);
  });
}

// src/hooks/useDriverGuide.ts
function resolveWaitTimeout(waitForTarget, fallbackMs) {
  if (typeof waitForTarget === "number" && waitForTarget > 0) return waitForTarget;
  return waitForTarget ? fallbackMs : 0;
}
function useDriverGuide({
  steps,
  options,
  onStart,
  onComplete,
  onClose,
  onError
}) {
  const [isActive, setIsActive] = (0, import_react.useState)(false);
  const driverRef = (0, import_react.useRef)(null);
  const activeStepsRef = (0, import_react.useRef)([]);
  const transitioningRef = (0, import_react.useRef)(false);
  const abortRef = (0, import_react.useRef)(null);
  const latestRef = (0, import_react.useRef)({
    steps,
    options,
    onStart,
    onComplete,
    onClose,
    onError
  });
  (0, import_react.useEffect)(() => {
    latestRef.current = { steps, options, onStart, onComplete, onClose, onError };
  });
  const cancelPendingTransition = (0, import_react.useCallback)(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    transitioningRef.current = false;
  }, []);
  const destroy = (0, import_react.useCallback)(() => {
    cancelPendingTransition();
    const instance = driverRef.current;
    driverRef.current = null;
    activeStepsRef.current = [];
    if (instance?.isActive()) {
      instance.destroy();
    }
    setIsActive(false);
  }, [cancelPendingTransition]);
  (0, import_react.useEffect)(() => destroy, [destroy]);
  const executeTransition = (0, import_react.useCallback)(
    async (stepIndex, direction) => {
      const instance = driverRef.current;
      if (!instance || !instance.isActive() || transitioningRef.current) return;
      const stepList = activeStepsRef.current;
      const currentStep = stepList[stepIndex];
      if (!currentStep) return;
      const targetIndex = direction === "next" ? stepIndex + 1 : stepIndex - 1;
      const targetStep = stepList[targetIndex];
      const hook = direction === "next" ? currentStep.beforeNext : currentStep.beforePrev;
      const defaultTimeout = latestRef.current.options?.defaultWaitTimeout ?? DEFAULT_WAIT_TIMEOUT_MS;
      const waitMs = targetStep ? resolveWaitTimeout(targetStep.waitForTarget, defaultTimeout) : 0;
      if (!hook && waitMs === 0) {
        if (direction === "next") {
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
              new Error("La cible de l\u2019\xE9tape suivante est rest\xE9e introuvable ou invisible."),
              targetStep
            );
            return;
          }
        }
        if (!instance.isActive()) return;
        if (direction === "next") {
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
  const start = (0, import_react.useCallback)(
    (stepIndex = 0) => {
      destroy();
      const { steps: configuredSteps, options: userOptions } = latestRef.current;
      const mergedOptions = { ...DEFAULT_GUIDE_OPTIONS, ...userOptions };
      const { defaultWaitTimeout, ...driverConfig } = mergedOptions;
      const fallbackWaitMs = defaultWaitTimeout ?? DEFAULT_WAIT_TIMEOUT_MS;
      const runnableSteps = configuredSteps.filter((step) => {
        if (!step.element || step.waitForTarget) return true;
        if (step.skipIfMissing === false) return true;
        return Boolean(resolveVisibleTarget(step.element));
      });
      if (runnableSteps.length === 0) return;
      activeStepsRef.current = runnableSteps;
      const driverSteps = runnableSteps.map((step, index) => {
        const nextStep = runnableSteps[index + 1];
        const prevStep = runnableSteps[index - 1];
        const needsNextWrapper = Boolean(step.beforeNext) || Boolean(nextStep?.waitForTarget);
        const needsPrevWrapper = Boolean(step.beforePrev) || Boolean(prevStep?.waitForTarget);
        const waitMs = resolveWaitTimeout(step.waitForTarget, fallbackWaitMs);
        const driveStep = {
          disableActiveInteraction: step.disableActiveInteraction,
          allowPageInteraction: step.allowPageInteraction,
          scrollIntoView: step.scrollIntoView,
          focus: step.focus,
          data: step.data,
          ...waitMs > 0 ? { waitForElement: waitMs } : {}
        };
        if (step.element) {
          const target = step.element;
          driveStep.element = () => resolveVisibleTarget(target) || document.body;
        }
        if (step.popover || needsNextWrapper || needsPrevWrapper) {
          driveStep.popover = {
            ...step.popover,
            ...needsNextWrapper ? { onNextClick: () => void executeTransition(index, "next") } : {},
            ...needsPrevWrapper ? { onPrevClick: () => void executeTransition(index, "prev") } : {}
          };
        }
        return driveStep;
      });
      const config = {
        ...driverConfig,
        steps: driverSteps,
        onDestroyed: (_el, _step, opts) => {
          cancelPendingTransition();
          if (driverRef.current === instance) {
            driverRef.current = null;
            activeStepsRef.current = [];
            setIsActive(false);
          }
          const reason = opts.reason;
          if (reason === "done") {
            latestRef.current.onComplete?.();
          }
          latestRef.current.onClose?.(reason);
        }
      };
      const instance = (0, import_driver.driver)(config);
      driverRef.current = instance;
      setIsActive(true);
      latestRef.current.onStart?.();
      instance.drive(stepIndex);
    },
    [cancelPendingTransition, destroy, executeTransition]
  );
  const moveNext = (0, import_react.useCallback)(() => {
    const instance = driverRef.current;
    if (!instance || !instance.isActive()) return;
    const currentIndex = instance.getActiveIndex() ?? 0;
    void executeTransition(currentIndex, "next");
  }, [executeTransition]);
  const movePrevious = (0, import_react.useCallback)(() => {
    const instance = driverRef.current;
    if (!instance || !instance.isActive()) return;
    const currentIndex = instance.getActiveIndex() ?? 0;
    void executeTransition(currentIndex, "prev");
  }, [executeTransition]);
  return {
    start,
    destroy,
    moveNext,
    movePrevious,
    isActive
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_GUIDE_OPTIONS,
  DEFAULT_WAIT_TIMEOUT_MS,
  delay,
  findVisibleElement,
  isElementVisible,
  resolveVisibleTarget,
  useDriverGuide,
  waitForVisibleElement
});
//# sourceMappingURL=index.cjs.map
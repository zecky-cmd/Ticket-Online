import type { GuideElementTarget } from '../types/guide.types';

/**
 * Promesse de pause simple, annulable via `AbortSignal`.
 */
export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0 || signal?.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Vérifie si un élément DOM est réellement visible à l'écran
 * (connecté au DOM, non masqué par `display: none` / `visibility: hidden`, dimensions non nulles).
 */
export function isElementVisible(element: Element | null | undefined): element is Element {
  if (!element || !element.isConnected) return false;
  const style = window.getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/**
 * Recherche le premier élément DOM correspondant au sélecteur (ou à la liste de sélecteurs)
 * qui soit présent et visible à l'écran.
 */
export function findVisibleElement(selectors: string | string[]): Element | null {
  if (typeof document === 'undefined') return null;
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

/**
 * Résout une cible d'étape générique (sélecteur, tableau, Element ou fonction)
 * uniquement si l'élément résolu est visible.
 */
export function resolveVisibleTarget(target?: GuideElementTarget): Element | null {
  if (!target || typeof document === 'undefined') return null;

  if (typeof target === 'function') {
    const el = target();
    return isElementVisible(el) ? el : null;
  }

  if (typeof target === 'object' && 'nodeType' in target) {
    return isElementVisible(target) ? target : null;
  }

  return findVisibleElement(target);
}

/**
 * Attend qu'une cible devienne disponible et visible dans le DOM (via `requestAnimationFrame`),
 * jusqu'à expiration de `timeoutMs` ou annulation via `signal`.
 */
export function waitForVisibleElement(
  target: GuideElementTarget,
  timeoutMs = 1500,
  signal?: AbortSignal
): Promise<Element | null> {
  if (signal?.aborted) return Promise.resolve(null);

  const immediate = resolveVisibleTarget(target);
  if (immediate) return Promise.resolve(immediate);

  return new Promise((resolve) => {
    const start = performance.now();
    let rafId = 0;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      signal?.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      cleanup();
      resolve(null);
    };

    signal?.addEventListener('abort', onAbort, { once: true });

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

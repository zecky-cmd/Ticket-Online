import { afterEach, describe, expect, it, vi } from 'vitest';
import { delay, findVisibleElement, isElementVisible, waitForVisibleElement } from '../src/utils/dom';

function mockElementRect(el: Element, width: number, height: number) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    width,
    height,
    top: 0,
    left: 0,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
}

describe('utils/dom', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('retourne true uniquement pour un élément connecté, visible et de dimensions non nulles', () => {
    const visibleEl = document.createElement('div');
    document.body.appendChild(visibleEl);
    mockElementRect(visibleEl, 120, 40);
    expect(isElementVisible(visibleEl)).toBe(true);

    const hiddenEl = document.createElement('div');
    hiddenEl.style.display = 'none';
    document.body.appendChild(hiddenEl);
    mockElementRect(hiddenEl, 120, 40);
    expect(isElementVisible(hiddenEl)).toBe(false);

    const zeroEl = document.createElement('div');
    document.body.appendChild(zeroEl);
    mockElementRect(zeroEl, 0, 0);
    expect(isElementVisible(zeroEl)).toBe(false);

    const detachedEl = document.createElement('div');
    mockElementRect(detachedEl, 100, 30);
    expect(isElementVisible(detachedEl)).toBe(false);
  });

  it('findVisibleElement ignore les cibles masquées et sélectionne le premier sélecteur visible (Desktop/Mobile)', () => {
    const desktopNav = document.createElement('nav');
    desktopNav.setAttribute('data-tour', 'desktop-nav');
    desktopNav.style.display = 'none';
    document.body.appendChild(desktopNav);
    mockElementRect(desktopNav, 0, 0);

    const mobileNav = document.createElement('nav');
    mobileNav.setAttribute('data-tour', 'mobile-nav');
    document.body.appendChild(mobileNav);
    mockElementRect(mobileNav, 360, 56);

    const found = findVisibleElement([
      '[data-tour="desktop-nav"]',
      '[data-tour="mobile-nav"]',
    ]);
    expect(found).toBe(mobileNav);
  });

  it('findVisibleElement retourne null quand aucune cible valide n’existe', () => {
    expect(findVisibleElement('[data-tour="inexistant"]')).toBeNull();
  });

  it('waitForVisibleElement attend qu’un élément apparaisse dans le DOM', async () => {
    setTimeout(() => {
      const modalEl = document.createElement('div');
      modalEl.setAttribute('data-tour', 'async-modal');
      document.body.appendChild(modalEl);
      mockElementRect(modalEl, 400, 300);
    }, 30);

    const found = await waitForVisibleElement('[data-tour="async-modal"]', 500);
    expect(found).not.toBeNull();
    expect(found?.getAttribute('data-tour')).toBe('async-modal');
  });

  it('waitForVisibleElement retourne null après expiration du timeout', async () => {
    const found = await waitForVisibleElement('[data-tour="never-appears"]', 60);
    expect(found).toBeNull();
  });

  it('waitForVisibleElement et delay s’annulent proprement via AbortSignal', async () => {
    const controller = new AbortController();
    const waitPromise = waitForVisibleElement('[data-tour="aborted"]', 1000, controller.signal);
    const delayPromise = delay(1000, controller.signal);

    controller.abort();

    await expect(waitPromise).resolves.toBeNull();
    await expect(delayPromise).resolves.toBeUndefined();
  });
});

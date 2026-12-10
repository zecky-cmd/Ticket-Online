import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDriverGuide } from '../src';
import type { GuideStep } from '../src';

// Mock contrôlé de driver.js pour piloter les callbacks et vérifier le cycle de vie
const mockState = {
  instances: [] as Array<{
    config: Record<string, any>;
    active: boolean;
    activeIndex: number;
    drive: ReturnType<typeof vi.fn>;
    destroy: ReturnType<typeof vi.fn>;
    moveNext: ReturnType<typeof vi.fn>;
    movePrevious: ReturnType<typeof vi.fn>;
    isActive: ReturnType<typeof vi.fn>;
    getActiveIndex: ReturnType<typeof vi.fn>;
  }>,
};

vi.mock('driver.js', () => ({
  driver: vi.fn((config: Record<string, any>) => {
    const instance = {
      config,
      active: false,
      activeIndex: 0,
      drive: vi.fn((idx = 0) => {
        instance.active = true;
        instance.activeIndex = idx;
      }),
      destroy: vi.fn((reason = 'api') => {
        if (!instance.active) return;
        instance.active = false;
        config.onDestroyed?.(undefined, undefined, { reason });
      }),
      moveNext: vi.fn(() => {
        instance.activeIndex += 1;
      }),
      movePrevious: vi.fn(() => {
        instance.activeIndex = Math.max(0, instance.activeIndex - 1);
      }),
      isActive: vi.fn(() => instance.active),
      getActiveIndex: vi.fn(() => instance.activeIndex),
    };
    mockState.instances.push(instance);
    return instance;
  }),
}));

function mountVisibleTarget(tourId: string) {
  const el = document.createElement('div');
  el.setAttribute('data-tour', tourId);
  document.body.appendChild(el);
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    width: 100,
    height: 40,
    top: 0,
    left: 0,
    right: 100,
    bottom: 40,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  return el;
}

describe('useDriverGuide', () => {
  beforeEach(() => {
    mockState.instances = [];
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('démarre le guide, maintient isActive réactif et détruit proprement', () => {
    mountVisibleTarget('step-1');
    const onStart = vi.fn();
    const onClose = vi.fn();
    const onComplete = vi.fn();

    const steps: GuideStep[] = [
      { element: '[data-tour="step-1"]', popover: { title: 'Étape 1' } },
    ];

    const { result } = renderHook(() =>
      useDriverGuide({ steps, onStart, onClose, onComplete })
    );

    expect(result.current.isActive).toBe(false);

    act(() => {
      result.current.start();
    });

    expect(result.current.isActive).toBe(true);
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(mockState.instances[0].drive).toHaveBeenCalledWith(0);

    // Fin normale du guide via bouton Terminer ('done')
    act(() => {
      mockState.instances[0].destroy('done');
    });

    expect(result.current.isActive).toBe(false);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith('done');
  });

  it('détruit l’instance active lors du démontage du composant et lors d’un redémarrage', () => {
    mountVisibleTarget('step-1');
    const steps: GuideStep[] = [
      { element: '[data-tour="step-1"]', popover: { title: 'Étape 1' } },
    ];

    const { result, unmount } = renderHook(() => useDriverGuide({ steps }));

    act(() => {
      result.current.start();
    });
    const firstInstance = mockState.instances[0];
    expect(firstInstance.isActive()).toBe(true);

    // Redémarrage répété : doit détruire la précédente instance
    act(() => {
      result.current.start();
    });
    expect(firstInstance.destroy).toHaveBeenCalledTimes(1);
    const secondInstance = mockState.instances[1];
    expect(secondInstance.isActive()).toBe(true);

    // Démontage React : doit détruire l'instance en cours
    unmount();
    expect(secondInstance.destroy).toHaveBeenCalledTimes(1);
  });

  it('filtre les étapes invisibles et résout les sélecteurs multiples', () => {
    const hiddenEl = document.createElement('div');
    hiddenEl.setAttribute('data-tour', 'hidden-step');
    hiddenEl.style.display = 'none';
    document.body.appendChild(hiddenEl);

    const mobileEl = mountVisibleTarget('mobile-only');

    const steps: GuideStep[] = [
      { element: '[data-tour="hidden-step"]', popover: { title: 'Masquée' } },
      {
        element: ['[data-tour="desktop-missing"]', '[data-tour="mobile-only"]'],
        popover: { title: 'Multi-cible' },
      },
    ];

    const { result } = renderHook(() => useDriverGuide({ steps }));

    act(() => {
      result.current.start();
    });

    const driverSteps = mockState.instances[0].config.steps;
    expect(driverSteps).toHaveLength(1);
    expect(driverSteps[0].element()).toBe(mobileEl);
  });

  it('gère les transitions asynchrones et empêche les transitions concurrentes (double-clic)', async () => {
    mountVisibleTarget('home');

    let resolveOpen!: () => void;
    const beforeNext = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveOpen = () => {
            mountVisibleTarget('modal-step');
            resolve();
          };
        })
    );

    const steps: GuideStep[] = [
      {
        element: '[data-tour="home"]',
        popover: { title: 'Accueil' },
        beforeNext,
      },
      {
        element: '[data-tour="modal-step"]',
        waitForTarget: 500,
        popover: { title: 'Modale' },
      },
    ];

    const { result } = renderHook(() => useDriverGuide({ steps }));

    act(() => {
      result.current.start();
    });

    const inst = mockState.instances[0];
    const onNextClick = inst.config.steps[0].popover.onNextClick;

    // Simule un double-clic rapide avant la fin de beforeNext
    act(() => {
      onNextClick();
      onNextClick();
    });

    expect(beforeNext).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveOpen();
    });

    expect(inst.moveNext).toHaveBeenCalledTimes(1);
  });

  it('gère les erreurs de callback et les cibles introuvables sans bloquer le guide', async () => {
    mountVisibleTarget('home');
    const onError = vi.fn();

    const steps: GuideStep[] = [
      {
        element: '[data-tour="home"]',
        popover: { title: 'Accueil' },
        beforeNext: async () => {
          throw new Error('Ouverture impossible');
        },
      },
      {
        element: '[data-tour="never-mounted"]',
        waitForTarget: 50,
        popover: { title: 'Modale absente' },
      },
    ];

    const { result } = renderHook(() => useDriverGuide({ steps, onError }));

    act(() => {
      result.current.start();
    });

    const inst = mockState.instances[0];

    await act(async () => {
      inst.config.steps[0].popover.onNextClick();
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(inst.moveNext).not.toHaveBeenCalled();

    // Vérifie que le guide reste manipulable et destructible proprement après l'erreur
    act(() => {
      result.current.destroy();
    });
    expect(result.current.isActive).toBe(false);
  });
});

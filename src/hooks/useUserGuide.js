import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { delay, useDriverGuide } from 'react-driver-guide';

const MODAL_ENTER_DELAY_MS = 320;
const MODAL_EXIT_DELAY_MS = 240;

const TICKET_STEPPER_SELECTORS = [
  '[data-tour="ticket-stepper-desktop"]',
  '[data-tour="ticket-stepper-mobile"]',
];
const MAP_TOOLBAR_SELECTORS = ['[data-tour="map-toolbar"]'];
const SATISFACTION_STEPPER_SELECTORS = [
  '[data-tour="satisfaction-stepper-desktop"]',
  '[data-tour="satisfaction-stepper-mobile"]',
];
const NAV_SELECTORS = ['[data-tour="main-nav"]', '[data-tour="mobile-nav"]'];

/**
 * Hook métier S2Q pilotant le guide utilisateur interactif via `react-driver-guide`.
 *
 * Contient uniquement la configuration spécifique au portail :
 * - les 5 étapes de la page d'accueil ;
 * - les 3 étapes d'exploration des modales (Ticket, Carte des agences, Satisfaction) ;
 * - l'ouverture/fermeture des modales Redux via `onOpenModal` / `onCloseModal`.
 *
 * @param {Object} options
 * @param {(modal: 'ticket'|'map'|'satisfaction') => void} options.onOpenModal - Ouvre une modale via Redux
 * @param {() => void} options.onCloseModal - Ferme la modale active
 * @returns {{ startGuide: () => void, isActive: boolean }}
 */
export default function useUserGuide({ onOpenModal, onCloseModal }) {
  const openedModalByGuideRef = useRef(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );

  // Synchronise le placement des bulles si la fenêtre change de format
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(max-width: 767px)');
    const handleChange = (e) => setIsMobile(e.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const openModalStep = useCallback(
    async (modal, { signal }) => {
      openedModalByGuideRef.current = true;
      onOpenModal?.(modal);
      await delay(MODAL_ENTER_DELAY_MS, signal);
    },
    [onOpenModal]
  );

  const closeModalStep = useCallback(
    async ({ signal }) => {
      openedModalByGuideRef.current = false;
      onCloseModal?.();
      await delay(MODAL_EXIT_DELAY_MS, signal);
    },
    [onCloseModal]
  );

  const steps = useMemo(
    () => [
      {
        element: '[data-tour="hero-cta"]',
        popover: {
          title: 'Prendre un ticket en ligne',
          description:
            'Cliquez ici à tout moment pour réserver votre passage en agence et recevoir votre ticket sans faire la queue.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="quick-access"]',
        popover: {
          title: 'Vos accès rapides',
          description:
            'Accédez en un clic à la prise de ticket, à la carte des agences en temps réel ou au questionnaire de satisfaction.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '[data-tour="agency-stats"]',
        popover: {
          title: 'Suivi de l’attente en direct',
          description:
            'Consultez le nombre de clients en attente, la répartition Caisse / Gestionnaire et le détail par opération.',
          side: isMobile ? 'top' : 'right',
          align: 'center',
        },
      },
      {
        element: '[data-tour="mini-map"]',
        popover: {
          title: 'Mini-carte interactive',
          description:
            'Explorez les agences sur la carte, lancez une recherche rapide ou utilisez les boutons en bas pour l’itinéraire, votre avis ou un ticket.',
          side: isMobile ? 'top' : 'left',
          align: 'center',
        },
      },
      {
        element: NAV_SELECTORS,
        popover: {
          title: 'Navigation directe',
          description:
            'Retrouvez rapidement les écrans Agences, Tickets et Avis depuis cette barre de navigation.',
          side: isMobile ? 'top' : 'bottom',
          align: 'center',
        },
        beforeNext: (ctx) => openModalStep('ticket', ctx),
      },
      {
        element: TICKET_STEPPER_SELECTORS,
        waitForTarget: 1500,
        popover: {
          title: 'Parcours Prise de ticket',
          description:
            'Choisissez votre agence et votre opération (1), réservez votre créneau (2), puis saisissez vos coordonnées pour recevoir votre ticket et QR code (3).',
          side: isMobile ? 'bottom' : 'right',
          align: 'start',
        },
        beforePrev: closeModalStep,
        beforeNext: (ctx) => openModalStep('map', ctx),
      },
      {
        element: MAP_TOOLBAR_SELECTORS,
        waitForTarget: 1500,
        popover: {
          title: 'Carte complète des agences & GAB',
          description:
            'Recherchez une agence ou une ville, filtrez entre Agences et GAB, et visualisez les disponibilités et itinéraires sur tout le réseau.',
          side: 'bottom',
          align: 'center',
        },
        beforePrev: (ctx) => openModalStep('ticket', ctx),
        beforeNext: (ctx) => openModalStep('satisfaction', ctx),
      },
      {
        element: SATISFACTION_STEPPER_SELECTORS,
        waitForTarget: 1500,
        popover: {
          title: 'Votre avis compte',
          description:
            'Sélectionnez l’agence visitée, notez votre expérience et partagez vos remarques en moins d’une minute.',
          side: isMobile ? 'bottom' : 'right',
          align: 'start',
        },
        beforePrev: (ctx) => openModalStep('map', ctx),
      },
    ],
    [isMobile, openModalStep, closeModalStep]
  );

  const { start, isActive } = useDriverGuide({
    steps,
    options: {
      stageRadius: 18,
      popoverClass: 's2q-tour-popover',
    },
    onStart: () => {
      openedModalByGuideRef.current = false;
    },
    onClose: () => {
      if (openedModalByGuideRef.current) {
        openedModalByGuideRef.current = false;
        onCloseModal?.();
      }
    },
  });

  const startGuide = useCallback(() => {
    start();
  }, [start]);

  return { startGuide, isActive };
}

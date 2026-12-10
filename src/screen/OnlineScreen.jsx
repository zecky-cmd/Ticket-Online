import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { agencyService } from '../services/agencyService';
import { societeService } from '../services/societeService';
import { openModal, closeModal } from '../features/modalSlice';
import { setSelectedAgency as setReduxSelectedAgency } from '../features/agencySlice';
import { setSocieteData } from '../features/societeSlice';
import { setCustomPrimaryColor } from '../features/themeSlice';
import useSociete from '../hooks/useSociete';
import usePrimaryColor from '../hooks/usePrimaryColor';
import useUserGuide from '../hooks/useUserGuide';
import Layout from '../layout/Layout';
import Container from '../layout/Container';

// Composants de la page d'accueil Synapse S2Q
import HomeHero from './home/HomeHero';
import HomeQuickAccess from './home/HomeQuickAccess';
import HomeFluiditySection from './home/HomeFluiditySection';
import BottomNav from '../components/BottomNav';

// Modales fonctionnelles
import TicketScreen from './ticket/TicketScreen';
import SatisfactionScreen from './satisfaction/SatisfactionScreen';
import AgencyMapScreen from './map/AgencyMapScreen';

/**
 * Screen Principal : Portail d'Accueil S2Q (Template Multi-Clients)
 *
 * Conforme aux maquettes au pixel près :
 * - Thème couleur configurable via Redux / siteConfig
 * - Hero avec visuel d'accueil et double CTA
 * - Barre des 4 piliers d'accès rapide
 * - Section Fluidité en direct (statistiques en temps réel + mini-carte interactive)
 * - Section Expérience Synapse & Encart promotionnel
 * - Bottom Navigation Bar tactile sur Mobile (Accueil, Agences, Avis, Tickets, Plus)
 * - 100% connecté aux modales existantes (Ticket, Agences, Satisfaction)
 */
export default function OnlineScreen() {
  const dispatch = useDispatch();

  const theme = useSelector((state) => state.theme.theme);
  const activeModal = useSelector((state) => state.modal.activeModal);
  const { name: societeName, color: societeColor } = useSociete();

  // Synchronise le titre et la couleur du thème avec la société chargée.
  useEffect(() => {
    if (societeName) {
      document.title = `${societeName} - Ticket & Rendez-vous en ligne`;
    }
  }, [societeName]);

  useEffect(() => {
    if (societeColor) {
      dispatch(setCustomPrimaryColor(societeColor));
    }
  }, [societeColor, dispatch]);

  const [agencies, setAgencies] = useState([]);
  const [agenciesLoading, setAgenciesLoading] = useState(true);
  const [selectedAgency, setSelectedAgency] = useState(null);
  const [mobileTab, setMobileTab] = useState('home');

  // Fermeture différée des modales (animation de sortie ~200ms)
  const [closingModal, setClosingModal] = useState(/** @type {string | null} */ (null));
  const closeTimerRef = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));

  const handleOpenModal = (/** @type {string} */ modal) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setClosingModal(null);
    dispatch(openModal(modal));
  };

  const handleCloseModal = () => {
    if (!activeModal || closingModal) return;
    setClosingModal(activeModal);
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setClosingModal(null);
      dispatch(closeModal());
    }, 200);
  };

  const { startGuide } = useUserGuide({
    onOpenModal: handleOpenModal,
    onCloseModal: handleCloseModal,
  });

  const handleOpenTicketForAgency = (/** @type {any} */ agency) => {
    if (agency) {
      setSelectedAgency(agency);
      dispatch(setReduxSelectedAgency(agency));
    }
    handleOpenModal('ticket');
  };

  const handleOpenSatisfactionForAgency = (/** @type {any} */ agency) => {
    if (agency) {
      setSelectedAgency(agency);
      dispatch(setReduxSelectedAgency(agency));
    }
    handleOpenModal('satisfaction');
  };

  // Chargement de la configuration de la société (logo base64, nom, téléphone, slogan, couleur)
  useEffect(() => {
    let active = true;
    societeService
      .getSocieteByCode()
      .then((data) => {
        if (!active || !data) return;
        dispatch(setSocieteData(data));
      })
      .catch((err) => {
        if (active) {
          console.warn('Chargement de la configuration société échoué, utilisation des valeurs de repli.', err);
        }
      });
    return () => {
      active = false;
    };
  }, [dispatch]);

  // Chargement des agences depuis l'API ou le mock
  useEffect(() => {
    let active = true;
    agencyService
      .getAgencies()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setAgencies(data);
          // Agence par défaut : Cocody ou la première
          const cocody = data.find((a) => a.name?.toLowerCase().includes('cocody')) || data[0];
          setSelectedAgency(cocody || null);
        }
      })
      .catch((err) => {
        console.error('Chargement des agences échoué.', err);
      })
      .finally(() => {
        if (active) setAgenciesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const primaryColor = usePrimaryColor();

  return (
    <Layout>
      <div className="w-full">
        <Container maxWidth="max-w-7xl" padding={true} className="w-full">
          {/* 1. Hero Section (Accroche + CTA + Bannière) */}
          <HomeHero
            onOpenTicket={() => handleOpenModal('ticket')}
            onStartGuide={startGuide}
            primaryColor={primaryColor}
          />

          {/* 2. Barre des 4 Accès Rapides */}
          <HomeQuickAccess
            onOpenTicket={() => handleOpenModal('ticket')}
            onOpenMap={() => handleOpenModal('map')}
            onOpenSatisfaction={() => handleOpenModal('satisfaction')}
            onFollowTicket={() => handleOpenModal('ticket')}
            primaryColor={primaryColor}
          />

          {/* 3. Section Fluidité en Temps Réel (Conteneur invisible 2 colonnes : Stats + Mini-Carte) */}
          <HomeFluiditySection
            agencies={agencies}
            agenciesLoading={agenciesLoading}
            selectedAgency={selectedAgency}
            onSelectAgency={setSelectedAgency}
            onOpenMap={() => handleOpenModal('map')}
            onOpenTicket={handleOpenTicketForAgency}
            onOpenSatisfaction={handleOpenSatisfactionForAgency}
            primaryColor={primaryColor}
          />

          {/* 4. Zone extensible (contenu libre) : appeler <SectionCard title="...">...</SectionCard> ici */}
          {/* <SectionCard /> */}
        </Container>
      </div>

      {/* ─── Navigation Inférieure Mobile (Fixe sur mobile) ─── */}
      <BottomNav
        activeTab={mobileTab}
        onTabChange={setMobileTab}
        onOpenMap={() => handleOpenModal('map')}
        onOpenSatisfaction={() => handleOpenModal('satisfaction')}
        onOpenTicket={() => handleOpenModal('ticket')}
        primaryColor={primaryColor}
      />

      {/* ─── Modales Existantes (Ouverture / Fermeture Préservée) ─── */}
      {activeModal === 'ticket' && (
        <TicketScreen
          isOpen
          isClosing={closingModal === 'ticket'}
          onClose={handleCloseModal}
          theme={theme}
          agencies={agencies}
          agenciesLoading={agenciesLoading}
        />
      )}

      {activeModal === 'satisfaction' && (
        <SatisfactionScreen
          isOpen
          isClosing={closingModal === 'satisfaction'}
          onClose={handleCloseModal}
          theme={theme}
          agencies={agencies}
          agenciesLoading={agenciesLoading}
        />
      )}

      {activeModal === 'map' && (
        <AgencyMapScreen
          isOpen
          isClosing={closingModal === 'map'}
          onClose={handleCloseModal}
          theme={theme}
          agencies={agencies}
          onOpenSatisfaction={handleOpenSatisfactionForAgency}
        />
      )}
    </Layout>
  );
}

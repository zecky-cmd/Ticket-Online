import { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, Ticket, Loader2 } from 'lucide-react';
import { catalogService } from '../../services/catalogService';
import { gestionnaireService } from '../../services/gestionnaireService';
import { ticketService } from '../../services/ticketService';
import { setCreatedTicket as setReduxTicket } from '../../features/ticketSlice';
import { setSelectedAgency as setReduxAgency } from '../../features/agencySlice';

import TicketSidebarStepper from './components/TicketSidebarStepper';
import TicketFeedbackBanner from './components/TicketFeedbackBanner';
import StepAgencyPrestation from './components/StepAgencyPrestation';
import StepTimeslot from './components/StepTimeslot';
import StepCustomerInfo from './components/StepCustomerInfo';
import TicketReceipt from './components/TicketReceipt';
import TicketDeliveryModal from './components/TicketDeliveryModal';
import Modal from '../../globalComponents/ui/Modal';

/** Formate une date ISO (YYYY-MM-DD) en libellé lisible fr (ex: Mercredi 12 Novembre). */
function formatDateLabel(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  const text = date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Jour court pour le payload de rendez-vous (ex: "Mer"). */
function formatShortDay(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return new Date(Number(y), Number(m) - 1, Number(d))
    .toLocaleDateString('fr-FR', { weekday: 'short' })
    .replace('.', '');
}

/**
 * Screen / Modal Prise de Ticket S2Q — Parcours Optimisé en 3 Étapes
 * 
 * 1. Opération (Agence + Opérations groupées façon Borne Physique)
 * 2. Créneau (Date & Heure)
 * 3. Vos coordonnées (Validation du ticket)
 * 4. Reçu final
 */
export default function TicketScreen({
  isOpen,
  isClosing = false,
  onClose,
  theme,
  agencies = [],
  agenciesLoading = false,
}) {
  const dispatch = useDispatch();
  const reduxSelectedAgency = useSelector((state) => /** @type {any} */ (state)?.agency?.selectedAgency);

  // État de réduction de la sidebar gauche
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Navigation (1: Opération, 2: Créneau, 3: Vos infos, 4: Reçu)
  const [currentStep, setCurrentStep] = useState(1);

  // 1. Agence
  const [selectedAgencyIdOverride, setSelectedAgencyIdOverride] = useState(/** @type {string | null} */ (null));
  const selectedAgencyId = selectedAgencyIdOverride ?? reduxSelectedAgency?.id ?? null;

  // 2. Catalogue services + prestations (chargé automatiquement pour l'agence)
  const [services, setServices] = useState(/** @type {any[]} */ ([]));
  const [servicesLoading, setServicesLoading] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(/** @type {string | null} */ (null));
  const [selectedPrestationId, setSelectedPrestationId] = useState(/** @type {string | null} */ (null));

  // 3. Gestionnaire (si l'opération est de type gestionnaire) — aucun choix par défaut
  const [gestionnaires, setGestionnaires] = useState(/** @type {any[]} */ ([]));
  const [gestionnairesLoading, setGestionnairesLoading] = useState(false);
  const [selectedGestionnaireId, setSelectedGestionnaireId] = useState(/** @type {string | null} */ (null));

  // 4. Créneau (date + heure)
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  // Disponibilité du jour chargée depuis l'API (rendezvous/disponibilites)
  const [dayAvailability, setDayAvailability] = useState(/** @type {any} */ (null));
  const [dayLoading, setDayLoading] = useState(false);

  // CAPTCHA anti-robot (rendezvous/captcha)
  const [captcha, setCaptcha] = useState(/** @type {any} */ (null));
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaError, setCaptchaError] = useState('');

  // 5. Coordonnées & Statut Client (masqué tant que le statut client n'est pas choisi)
  const [isClient, setIsClient] = useState(/** @type {boolean | null} */ (null));
  const [accountNumber, setAccountNumber] = useState('');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  // États réseau & résultat
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [createdTicket, setCreatedTicket] = useState(/** @type {any} */ (null));
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);

  // Objets résolus
  const currentAgency = agencies.find((a) => String(a.id) === String(selectedAgencyId)) || null;
  const currentService = services.find((s) => s.id === selectedServiceId) || null;
  const currentPrestation = currentService?.prestations?.find((p) => p.id === selectedPrestationId) || null;
  const needsGestionnaire = currentPrestation?.serviceType === 'gestionnaire';
  const currentGestionnaire = useMemo(() => {
    if (!selectedGestionnaireId) return null;
    if (selectedGestionnaireId === 'auto') {
      return { id: 'auto', name: 'Sans préférence', isAuto: true, managerToken: '' };
    }
    return gestionnaires.find((g) => String(g.id) === String(selectedGestionnaireId)) || null;
  }, [gestionnaires, selectedGestionnaireId]);

  // Étapes épurées en 3 temps
  const steps = useMemo(() => {
    return [
      { id: 1, key: 'operation', label: 'Opération' },
      { id: 2, key: 'timeslot', label: 'Créneau' },
      { id: 3, key: 'customer', label: 'Vos informations' },
    ];
  }, []);

  // Déclencheur de chargement du catalogue (dérivé de l'ouverture + agence active)
  const catalogKey = isOpen && selectedAgencyId ? String(selectedAgencyId) : null;
  const [lastCatalogKey, setLastCatalogKey] = useState(/** @type {string | null} */ (null));
  const [fetchKey, setFetchKey] = useState(/** @type {string | null} */ (null));
  if (lastCatalogKey !== catalogKey) {
    setLastCatalogKey(catalogKey);
    if (catalogKey) {
      setServicesLoading(true);
      setErrorMessage('');
      setFetchKey(catalogKey);
    } else {
      setServices([]);
      setFetchKey(null);
    }
  }

  // Chargement automatique des opérations dès qu'une agence est active
  useEffect(() => {
    if (!fetchKey) return;
    let isMounted = true;

    catalogService
      .getAgencyPrestations(fetchKey)
      .then((list) => {
        if (isMounted) {
          setServices(list);
        }
      })
      .catch((err) => {
        console.error('Erreur chargement opérations :', err);
        if (isMounted) {
          setErrorMessage('Impossible de charger les opérations de cette agence.');
        }
      })
      .finally(() => {
        if (isMounted) setServicesLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [fetchKey]);

  // Déclencheur de chargement de la disponibilité du jour (dépend de l'agence, prestation, date, gestionnaire)
  const slotsKey =
    selectedDate && selectedPrestationId && selectedAgencyId
      ? `${selectedAgencyId}|${selectedPrestationId}|${selectedDate}|${currentGestionnaire?.managerToken ?? ''}`
      : null;
  const [lastSlotsKey, setLastSlotsKey] = useState(/** @type {string | null} */ (null));
  const [slotsFetchKey, setSlotsFetchKey] = useState(/** @type {string | null} */ (null));
  if (lastSlotsKey !== slotsKey) {
    setLastSlotsKey(slotsKey);
    if (slotsKey) {
      setDayLoading(true);
      setSlotsFetchKey(slotsKey);
    } else {
      setDayAvailability(null);
      setSlotsFetchKey(null);
    }
  }

  // Chargement automatique de la disponibilité dès que la date est choisie
  useEffect(() => {
    if (!slotsFetchKey) return;
    let active = true;
    const [agencyId, prestationId, date, token] = slotsFetchKey.split('|');

    ticketService
      .getAvailabilities({ lgAgeid: agencyId, lgPresid: prestationId, date, managerToken: token })
      .then((info) => {
        if (active) setDayAvailability(info);
      })
      .catch((err) => {
        console.error('Erreur chargement de la disponibilité du jour :', err);
        if (active) {
          setDayAvailability(null);
          const status = /** @type {any} */ (err)?.response?.status;
          const apiMessage = /** @type {any} */ (err)?.response?.data?.message;
          setErrorMessage(
            status === 409
              ? apiMessage || "Les horaires de cette agence ne sont pas configurés. Contactez l'agence."
              : 'Impossible de vérifier les disponibilités pour cette date.'
          );
        }
      })
      .finally(() => {
        if (active) setDayLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slotsFetchKey]);

  // Déclencheur de chargement du CAPTCHA à l'arrivée sur l'étape Coordonnées
  const [lastCaptchaStep, setLastCaptchaStep] = useState(0);
  const [captchaFetchId, setCaptchaFetchId] = useState(0);
  if (currentStep === 3 && lastCaptchaStep !== 3) {
    setLastCaptchaStep(3);
    setCaptchaLoading(true);
    setCaptchaError('');
    setCaptchaAnswer('');
    setCaptchaFetchId((n) => n + 1);
  } else if (currentStep !== 3 && lastCaptchaStep !== 0) {
    setLastCaptchaStep(0);
  }

  // Recharge le challenge (bouton Rafraîchir / erreur CAPTCHA_FAILED)
  const refreshCaptcha = () => {
    setCaptchaLoading(true);
    setCaptchaError('');
    setCaptchaAnswer('');
    setCaptchaFetchId((n) => n + 1);
  };

  // Chargement du challenge CAPTCHA
  useEffect(() => {
    if (!captchaFetchId) return;
    let active = true;

    ticketService
      .getCaptcha()
      .then((challenge) => {
        if (!active) return;
        setCaptcha(challenge.token ? challenge : null);
        setCaptchaLoading(false);
      })
      .catch((err) => {
        console.error('Erreur chargement du captcha :', err);
        if (!active) return;
        const status = /** @type {any} */ (err)?.response?.status;
        setCaptcha(null);
        setCaptchaLoading(false);
        setCaptchaError(
          status === 429
            ? 'Trop de tentatives. Réessayez dans quelques secondes.'
            : status === 503
            ? 'Service anti-robot momentanément indisponible. Réessayez ou validez sans code.'
            : 'Impossible de charger le code de sécurité.'
        );
      });

    return () => {
      active = false;
    };
  }, [captchaFetchId]);

  // Changement d'agence : réinitialise l'opération
  const handleSelectAgency = (/** @type {string} */ agencyId) => {
    setSelectedAgencyIdOverride(agencyId);
    const ag = agencies.find((a) => String(a.id) === String(agencyId));
    if (ag) dispatch(setReduxAgency(ag));
    setSelectedServiceId(null);
    setSelectedPrestationId(null);
    setGestionnaires([]);
    setSelectedGestionnaireId(null);
    setErrorMessage('');
  };

  // Chargement des gestionnaires pour une prestation
  const loadGestionnaires = async (/** @type {string} */ prestationId) => {
    if (!selectedAgencyId || !prestationId) return;
    setGestionnairesLoading(true);
    setErrorMessage('');
    try {
      const list = await gestionnaireService.getGestionnairesWithAuto(
        selectedAgencyId,
        prestationId,
        selectedDate || undefined
      );
      setGestionnaires(list);
      setSelectedGestionnaireId(null);
    } catch (err) {
      console.error('Erreur de chargement des gestionnaires :', err);
      setErrorMessage('Impossible de charger la liste des gestionnaires.');
    } finally {
      setGestionnairesLoading(false);
    }
  };

  // Clic sur une tuile d'opération
  const handleSelectPrestation = (/** @type {any} */ pres, /** @type {any} */ serviceGroup) => {
    setSelectedServiceId(serviceGroup.id);
    setSelectedPrestationId(pres.id);
    setSelectedGestionnaireId(null);
    setErrorMessage('');

    if (pres.serviceType === 'gestionnaire') {
      loadGestionnaires(pres.id);
    } else {
      setGestionnaires([]);
    }
  };

  // Réinitialisation complète
  const handleReset = () => {
    setCurrentStep(1);
    setSelectedAgencyIdOverride(null);
    setServices([]);
    setSelectedServiceId(null);
    setSelectedPrestationId(null);
    setGestionnaires([]);
    setSelectedGestionnaireId(null);
    setSelectedDate('');
    setSelectedTime('');
    setIsClient(null);
    setAccountNumber('');
    setLastName('');
    setFirstName('');
    setPhoneNumber('');
    setEmail('');
    setCreatedTicket(null);
    setErrorMessage('');
    onClose();
  };

  // Soumission finale du ticket
  const handleGenerateTicket = async (overridesOrEvent = null) => {
    let overrides = null;
    if (overridesOrEvent && typeof overridesOrEvent.preventDefault === 'function') {
      overridesOrEvent.preventDefault();
    } else if (overridesOrEvent && typeof overridesOrEvent === 'object') {
      overrides = overridesOrEvent;
    }

    if (!currentAgency || !currentService || !currentPrestation) {
      setErrorMessage('Veuillez sélectionner une agence et une opération.');
      return;
    }

    if (!selectedDate || !selectedTime) {
      setErrorMessage('Veuillez choisir la date et l\'heure de votre passage.');
      return;
    }

    if (isClient === null) {
      setErrorMessage('Veuillez indiquer si vous êtes déjà client de la banque.');
      return;
    }

    if (isClient === true && !accountNumber.trim()) {
      setErrorMessage('En tant que client de la banque, veuillez renseigner votre numéro de compte.');
      return;
    }

    if (!lastName.trim() || !firstName.trim()) {
      setErrorMessage('Veuillez renseigner votre nom et vos prénoms.');
      return;
    }

    const effectivePhone = (overrides?.phoneNumber || phoneNumber).trim();
    const effectiveEmail = (overrides?.email !== undefined ? overrides.email : email).trim();

    if (!effectivePhone) {
      setErrorMessage('Veuillez renseigner votre numéro WhatsApp pour la réception du ticket.');
      return;
    }

    if (captcha?.token && !captchaAnswer.trim()) {
      setErrorMessage('Veuillez recopier le code de sécurité affiché.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');

      if (overrides?.phoneNumber) {
        setPhoneNumber(overrides.phoneNumber);
      }
      if (overrides?.email !== undefined) {
        setEmail(overrides.email);
      }

      const fullName = `${lastName.trim()} ${firstName.trim()}`;

      const ticketPayload = {
        agency: currentAgency,
        service: currentService,
        prestation: currentPrestation,
        gestionnaire: needsGestionnaire ? currentGestionnaire : null,
        timeslot: {
          day: formatShortDay(selectedDate),
          date: selectedDate,
          time: selectedTime,
        },
        isClient: isClient === true,
        accountNumber: isClient ? accountNumber.trim() : '',
        fullName,
        lastName: lastName.trim(),
        firstName: firstName.trim(),
        phoneNumber: effectivePhone,
        email: effectiveEmail,
        captchaToken: captcha?.token || '',
        captchaAnswer: captchaAnswer.trim(),
      };

      const ticket = await ticketService.createTicket(ticketPayload);

      setCreatedTicket(ticket);
      dispatch(setReduxTicket(ticket));
      setIsDeliveryModalOpen(false);
      setCurrentStep(4);
    } catch (error) {
      const err = /** @type {any} */ (error);
      const status = err?.response?.status;
      const apiMessage = err?.response?.data?.message;

      if (status === 403) {
        setErrorMessage('Code de sécurité incorrect ou expiré. Recopiez le nouveau code affiché.');
        refreshCaptcha();
        setIsDeliveryModalOpen(false);
        return;
      }

      if (status === 400 && !captcha?.token) {
        setErrorMessage('Veuillez recopier le code de sécurité pour valider.');
        refreshCaptcha();
        setIsDeliveryModalOpen(false);
        return;
      }

      if (status === 409) {
        setErrorMessage(
          apiMessage || 'Créneau indisponible ou quota atteint. Choisissez un autre créneau.'
        );
        setLastSlotsKey(null);
        setIsDeliveryModalOpen(false);
        return;
      }

      setErrorMessage(
        apiMessage || err?.message || 'Impossible de joindre le serveur S2Q. Veuillez réessayer.'
      );
      console.error('Erreur lors de la création du ticket:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Logique de navigation unifiée
  const canGoBack = currentStep > 1 && currentStep <= 3;
  const isLastStep = currentStep === 3;

  const handleBack = () => {
    setErrorMessage('');
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    setErrorMessage('');

    if (currentStep === 1) {
      if (!selectedAgencyId) {
        setErrorMessage('Veuillez sélectionner une agence bancaire.');
        return;
      }
      if (!selectedPrestationId) {
        setErrorMessage('Veuillez choisir votre opération.');
        return;
      }
      if (needsGestionnaire && !selectedGestionnaireId) {
        setErrorMessage('Veuillez sélectionner un conseiller ou opter pour « Sans préférence ».');
        return;
      }
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      if (!selectedDate || !selectedTime) {
        setErrorMessage('Veuillez sélectionner une date et renseigner une heure de passage.');
        return;
      }
      if (dayAvailability?.isFerie) {
        setErrorMessage(
          dayAvailability.ferieLibelle
            ? `L'agence est fermée ce jour-là : ${dayAvailability.ferieLibelle}.`
            : "L'agence est fermée (jour férié). Veuillez choisir une autre date."
        );
        return;
      }
      if (dayAvailability?.isGestionnaireAbsent) {
        setErrorMessage('Le conseiller sélectionné est absent ce jour-là. Veuillez choisir une autre date.');
        return;
      }
      if (dayAvailability?.openingTime && dayAvailability?.closingTime) {
        if (selectedTime < dayAvailability.openingTime || selectedTime > dayAvailability.closingTime) {
          setErrorMessage(`L'heure doit être comprise entre ${dayAvailability.openingTime} et ${dayAvailability.closingTime}.`);
          return;
        }
      }
      // Contrôle immédiat : le créneau doit être dans le futur
      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (selectedDate === todayIso) {
        const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (selectedTime <= currentTimeStr) {
          setErrorMessage("Cette heure est déjà passée aujourd'hui. Veuillez choisir une heure dans le futur.");
          return;
        }
      }
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      if (isClient === null) {
        setErrorMessage('Veuillez indiquer si vous êtes déjà client de la banque.');
        return;
      }
      if (isClient === true && !accountNumber.trim()) {
        setErrorMessage('En tant que client de la banque, veuillez renseigner votre numéro de compte.');
        return;
      }
      if (!lastName.trim() || !firstName.trim()) {
        setErrorMessage('Veuillez renseigner votre nom et vos prénoms.');
        return;
      }
      if (!phoneNumber.trim()) {
        setErrorMessage('Veuillez renseigner votre numéro WhatsApp pour la réception de votre ticket.');
        return;
      }
      if (!consentChecked) {
        setErrorMessage('Veuillez accepter le traitement de vos données personnelles.');
        return;
      }
      if (captcha?.token && !captchaAnswer.trim()) {
        setErrorMessage('Veuillez recopier le code de sécurité affiché.');
        return;
      }
      setIsDeliveryModalOpen(true);
      return;
    }
  };

  const isNextDisabled = useMemo(() => {
    if (currentStep === 1) {
      if (!selectedAgencyId || !selectedPrestationId || servicesLoading) return true;
      if (needsGestionnaire && !selectedGestionnaireId) return true;
      return false;
    }
    if (currentStep === 2) {
      if (!selectedDate || !selectedTime) return true;
      if (dayLoading) return true;
      if (dayAvailability?.isFerie || dayAvailability?.isGestionnaireAbsent) return true;
      if (dayAvailability?.openingTime && dayAvailability?.closingTime) {
        if (selectedTime < dayAvailability.openingTime || selectedTime > dayAvailability.closingTime) {
          return true;
        }
      }
      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (selectedDate === todayIso) {
        const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (selectedTime <= currentTimeStr) {
          return true;
        }
      }
      return false;
    }
    if (currentStep === 3) {
      if (isClient === null) return true;
      if (!lastName.trim() || !firstName.trim() || !phoneNumber.trim()) return true;
      if (isClient === true && !accountNumber.trim()) return true;
      if (!consentChecked) return true;
      if (captcha?.token && !captchaAnswer.trim()) return true;
      return isSubmitting;
    }
    return false;
  }, [
    currentStep,
    selectedAgencyId,
    selectedPrestationId,
    servicesLoading,
    needsGestionnaire,
    selectedGestionnaireId,
    selectedDate,
    selectedTime,
    dayAvailability,
    dayLoading,
    isClient,
    lastName,
    firstName,
    phoneNumber,
    accountNumber,
    consentChecked,
    captcha,
    captchaAnswer,
    isSubmitting,
  ]);

  const primaryColor = theme?.colors?.primary || '#008056';

  return (
    <Modal
      isOpen={isOpen}
      isClosing={isClosing}
      onClose={onClose}
      size="xl"
      className="p-0 overflow-hidden flex flex-col md:flex-row h-[94dvh] sm:h-[90vh] md:min-h-[640px] bg-[#fbfdfc]"
    >
      {/* ── COLONNE GAUCHE : SIDEBAR STEPPER COLLAPSIBLE (ÉTAPES 1 À 3) ── */}
      {currentStep <= 3 && (
        <TicketSidebarStepper
          title="Ticket"
          steps={steps}
          activeStepId={currentStep}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          onStepClick={(stepId) => {
            setErrorMessage('');
            setCurrentStep(Number(stepId));
          }}
          primaryColor={primaryColor}
        />
      )}

      {/* ── COLONNE DROITE : CONTENEUR STRICT MAQUETTE ── */}
      <div className="flex-1 flex flex-col justify-between overflow-hidden p-4 sm:p-5 bg-[#fbfdfc]">
        {/* Header avec bouton Fermer X discret en haut à droite */}
        <div className="flex items-center justify-between pb-2 shrink-0">
          <div>
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {currentAgency ? currentAgency.name : 'Rendez-vous en ligne'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="p-1 rounded-full hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* ── CARTE BLANCHE INTÉRIEURE (ZONE ENCADRÉE EN ROUGE) ── */}
        <div className={`flex-1 ${currentStep === 2 ? 'overflow-hidden p-3.5 sm:p-4' : 'overflow-y-auto p-4 sm:p-5'} overscroll-contain bg-white rounded-2xl border border-slate-200/80 shadow-2xs`}>
          {/* Étape 1 : Agence & Opération Unifiées (Style Borne) */}
          {currentStep === 1 && (
            <StepAgencyPrestation
              agencies={agencies}
              agenciesLoading={agenciesLoading}
              selectedAgencyId={selectedAgencyId}
              onSelectAgencyId={handleSelectAgency}
              services={services}
              servicesLoading={servicesLoading}
              selectedPrestationId={selectedPrestationId}
              onSelectPrestation={handleSelectPrestation}
              needsGestionnaire={needsGestionnaire}
              gestionnaires={gestionnaires}
              gestionnairesLoading={gestionnairesLoading}
              selectedGestionnaireId={selectedGestionnaireId}
              onSelectGestionnaireId={(id) => setSelectedGestionnaireId(id)}
              theme={theme}
            />
          )}

          {/* Étape 2 : Choix Créneau (Date & Heure) */}
          {currentStep === 2 && (
            <StepTimeslot
              selectedDate={selectedDate}
              setSelectedDate={(d) => {
                setSelectedDate(d);
                setErrorMessage('');
              }}
              selectedTime={selectedTime}
              setSelectedTime={(t) => {
                setSelectedTime(t);
                setErrorMessage('');
              }}
              dayAvailability={dayAvailability}
              dayLoading={dayLoading}
              theme={theme}
            />
          )}

          {/* Étape 3 : Coordonnées Client & Validation */}
          {currentStep === 3 && (
            <StepCustomerInfo
              lastName={lastName}
              setLastName={setLastName}
              firstName={firstName}
              setFirstName={setFirstName}
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              email={email}
              setEmail={setEmail}
              isClient={isClient}
              setIsClient={setIsClient}
              accountNumber={accountNumber}
              setAccountNumber={setAccountNumber}
              agency={currentAgency}
              service={currentService}
              prestation={currentPrestation}
              gestionnaire={needsGestionnaire ? currentGestionnaire : null}
              timeslotText={
                selectedDate && selectedTime
                  ? `${formatDateLabel(selectedDate)} à ${selectedTime}`
                  : 'À définir'
              }
              isSubmitting={isSubmitting}
              onSubmit={() => handleNext()}
              onBack={() => setCurrentStep(2)}
              theme={theme}
              hideActions={true}
              consentChecked={consentChecked}
              setConsentChecked={setConsentChecked}
              captcha={captcha}
              captchaLoading={captchaLoading}
              captchaError={captchaError}
              captchaAnswer={captchaAnswer}
              setCaptchaAnswer={setCaptchaAnswer}
              onRefreshCaptcha={refreshCaptcha}
            />
          )}

          {/* Étape 4 : Reçu & Confirmation du Ticket */}
          {currentStep === 4 && (
            <TicketReceipt
              ticket={createdTicket}
              theme={theme}
              onDone={handleReset}
            />
          )}
        </div>

        {/* ── BANDEAU ERREUR (S'AFFICHE UNIQUEMENT EN CAS D'ERREUR) ── */}
        {currentStep <= 3 && errorMessage && (
          <div className="pt-2 shrink-0">
            <TicketFeedbackBanner
              errorMessage={errorMessage}
              onClearError={() => setErrorMessage('')}
            />
          </div>
        )}

        {/* ── BOUTONS D'ACTION (BACK & NEXT) : ALIGNÉS EN BAS À DROITE ── */}
        {currentStep <= 3 && (
          <div className="pt-2 flex items-center justify-end gap-2.5 shrink-0">
            {canGoBack && (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs sm:text-sm tracking-tight border border-slate-200/60 shadow-2xs cursor-pointer transition-colors"
              >
                Back
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              disabled={isNextDisabled}
              className={`px-7 py-2.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight text-white shadow-md transition-all flex items-center gap-1.5 select-none ${
                isNextDisabled
                  ? 'opacity-50 cursor-not-allowed shadow-none'
                  : 'hover:opacity-95 active:scale-[0.98] cursor-pointer'
              }`}
              style={{
                backgroundColor: isNextDisabled ? '#94a3b8' : primaryColor,
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>En cours...</span>
                </>
              ) : isLastStep ? (
                <>
                  <Ticket className="w-3.5 h-3.5" />
                  <span>Confirmer le ticket</span>
                </>
              ) : (
                <span>Next</span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ── MODAL DE CONFIRMATION ET LIVRAISON DU TICKET (WHATSAPP / EMAIL) ── */}
      <TicketDeliveryModal
        isOpen={isDeliveryModalOpen}
        onClose={() => setIsDeliveryModalOpen(false)}
        onConfirm={(contactData) => handleGenerateTicket(contactData)}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
        phoneNumber={phoneNumber}
        email={email}
        firstName={firstName}
        lastName={lastName}
        agencyName={currentAgency?.name || ''}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        prestationName={currentPrestation?.name || ''}
        theme={theme}
      />
    </Modal>
  );
}

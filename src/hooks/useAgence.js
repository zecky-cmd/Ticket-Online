import { useMemo } from 'react';
import { useSelector } from 'react-redux';

/** Formate une durée d'attente en minutes. */
function formatWait(minutes) {
  return minutes != null ? `${minutes} min` : '';
}

/**
 * Détermine si une agence est fermée.
 * Une agence est considérée fermée si son statut est 'Fermé' OU si son
 * affluence est 'fermee' (contrat S2Q) ; tout autre statut est traité comme
 * ouvert (le service défaut déjà `status` à 'Ouvert').
 */
export function isAgenceClosed(agency) {
  if (!agency) return false;
  return agency.status === 'Fermé' || agency.affluence === 'fermee';
}

/** Construit le résumé d'une famille de files (caisse ou gestionnaire). */
function buildFamily(family, fallbackMinutes, singular, plural) {
  const waitMinutes = family?.waitMinutes ?? fallbackMinutes ?? null;
  const operatorsPresent = family?.operatorsPresent ?? null;

  return {
    waiting: family?.waiting ?? 0,
    waitLabel: family?.currentWaitTime || formatWait(waitMinutes) || '0 min',
    operatorsLabel:
      operatorsPresent != null
        ? `${operatorsPresent} ${operatorsPresent > 1 ? plural : singular}`
        : '',
  };
}

/** Détermine l'heure de fermeture lisible d'une agence. */
function getClosingTime(agency) {
  if (agency?.openUntil) return agency.openUntil.toLowerCase();
  if (agency?.hours) {
    const parts = agency.hours.split(/[-–à]/);
    if (parts.length > 1) {
      return parts[parts.length - 1].trim().toLowerCase();
    }
  }
  return '18h00';
}

/**
 * Version pure des informations d'affichage d'une agence.
 * Utilisable dans les boucles (marqueurs, tooltips) et dans les composants
 * qui reçoivent l'agence en prop — sans abonnement au store Redux.
 *
 * @param {any} agency
 */
export function getAgenceSummary(agency = null) {
  const waitMinutes = agency?.waitMinutes ?? null;
  const isClosed = isAgenceClosed(agency);
  const caisse = buildFamily(agency?.caisse, waitMinutes, 'caissier', 'caissiers');
  const gestionnaire = buildFamily(agency?.gestionnaire, waitMinutes, 'gestionnaire', 'gestionnaires');
  const waitingClients = agency?.waitingClients ?? 0;
  const hasCoordinates = agency?.lat != null && agency?.lng != null;
  const locationQuery = [agency?.name || 'BNI', agency?.address, agency?.city]
    .filter(Boolean)
    .join(' ');

  return {
    isGab: agency?.kind === 'gab',
    isClosed,
    isOpen: Boolean(agency && !isClosed),
    waitTimeLabel: agency?.currentWaitTime || formatWait(waitMinutes) || '0 min',
    waitingClients,
    waitingClientsLabel: `${waitingClients} ${waitingClients > 1 ? 'personnes' : 'personne'}`,
    caisse,
    gestionnaire,
    hasSplit: agency?.caisse?.waiting != null || agency?.gestionnaire?.waiting != null,
    operatorsSummary: [caisse.operatorsLabel, gestionnaire.operatorsLabel].filter(Boolean).join(' · '),
    closingTime: getClosingTime(agency),
    directionsUrl: hasCoordinates
      ? `https://www.google.com/maps/dir/?api=1&destination=${agency.lat},${agency.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`,
  };
}

/**
 * Filtre une liste d'agences selon un texte de recherche (nom, ville ou adresse).
 *
 * @param {any[]} [agencies=[]]
 * @param {string} [query='']
 * @returns {any[]}
 */
export function filterAgencesByQuery(agencies = [], query = '') {
  const term = String(query || '').trim().toLowerCase();
  if (!term) return agencies;
  return agencies.filter((agency) =>
    [agency?.name, agency?.city, agency?.address].some(
      (field) => field && String(field).toLowerCase().includes(term)
    )
  );
}

/**
 * Informations d'affichage de l'agence sélectionnée dans Redux.
 * Pour une agence reçue en prop, préférer `getAgenceSummary(agency)` (pur,
 * sans abonnement au store).
 */
export default function useAgence() {
  const reduxSelectedAgency = useSelector((state) => state.agency?.selectedAgency);
  return useMemo(() => getAgenceSummary(reduxSelectedAgency), [reduxSelectedAgency]);
}

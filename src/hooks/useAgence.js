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
 * ouvert.
 */
export function isAgenceClosed(agency) {
  if (!agency) return false;
  return agency.ageStatus === 'Fermé' || agency.ageAffluence === 'fermee';
}

/**
 * Construit le résumé d'une famille de files (caisse ou gestionnaire)
 * à partir des champs plats `age*`.
 */
function buildFamily(waiting, waitMinutes, fallbackWaitMinutes, operatorsPresent, singular, plural) {
  const resolvedWaitMinutes = waitMinutes ?? fallbackWaitMinutes ?? null;

  return {
    waiting: waiting ?? 0,
    waitLabel: formatWait(resolvedWaitMinutes) || '0 min',
    operatorsLabel:
      operatorsPresent != null
        ? `${operatorsPresent} ${operatorsPresent > 1 ? plural : singular}`
        : '',
  };
}

/** Détermine l'heure de fermeture lisible d'une agence. */
function getClosingTime(agency) {
  if (agency?.ageOpenUntil) return String(agency.ageOpenUntil).toLowerCase();
  if (agency?.ageHours) {
    const parts = agency.ageHours.split(/[-–à]/);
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
  const waitMinutes = agency?.ageWaitMinutes ?? null;
  const isClosed = isAgenceClosed(agency);
  const caisse = buildFamily(
    agency?.ageWaitingCaisse,
    agency?.ageWaitMinutesCaisse,
    waitMinutes,
    agency?.ageOperateursCaisse,
    'caissier',
    'caissiers'
  );
  const gestionnaire = buildFamily(
    agency?.ageWaitingGestionnaire,
    agency?.ageWaitMinutesGestionnaire,
    waitMinutes,
    agency?.ageOperateursGestionnaire,
    'gestionnaire',
    'gestionnaires'
  );
  const waitingClients = agency?.ageTotalWaiting ?? 0;
  const hasCoordinates = agency?.ageLatitude != null && agency?.ageLongitude != null;
  const locationQuery = [agency?.ageDescription || 'BNI', agency?.ageLocalisation, agency?.ageVille]
    .filter(Boolean)
    .join(' ');

  return {
    isGab: agency?.kind === 'gab',
    isClosed,
    isOpen: Boolean(agency && !isClosed),
    waitMinutes,
    waitTimeLabel: formatWait(waitMinutes) || '0 min',
    waitingClients,
    waitingClientsLabel: `${waitingClients} ${waitingClients > 1 ? 'personnes' : 'personne'}`,
    caisse,
    gestionnaire,
    hasSplit: agency?.ageWaitingCaisse != null || agency?.ageWaitingGestionnaire != null,
    operatorsSummary: [caisse.operatorsLabel, gestionnaire.operatorsLabel].filter(Boolean).join(' · '),
    closingTime: getClosingTime(agency),
    directionsUrl: hasCoordinates
      ? `https://www.google.com/maps/dir/?api=1&destination=${agency.ageLatitude},${agency.ageLongitude}`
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
    [agency?.ageDescription, agency?.ageVille, agency?.ageLocalisation].some(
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

import { apiClient } from './api';
import { SOC_ID, API_SERVICES } from './serveur';
import { extractList } from './apiHelpers';

/**
 * Parse une coordonnée : null si absente, non numérique ou hors plage
 * (filtre les données de test absurdes du type lat=80000, lng=-2404).
 * @param {any} v - Valeur brute
 * @param {boolean} isLat - true = latitude (|v| <= 90), false = longitude (|v| <= 180)
 */
function parseCoord(v, isLat) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  const max = isLat ? 90 : 180;
  return Math.abs(n) <= max ? n : null;
}

/**
 * Détermine l'état d'affluence selon la spécification S2Q (str_ageaffluence / int_agewaitminutes) :
 * - fluide  : attente estimée ≤ 10 min
 * - moyenne : attente 11 à 25 min
 * - forte   : attente > 25 min
 */
function computeAffluence(strAffluence, waitMinutes) {
  const raw = String(strAffluence || '').trim().toLowerCase();
  if (raw === 'fluide' || raw === 'moyenne' || raw === 'forte' || raw === 'fermee') {
    return raw;
  }
  if (raw === 'moderee' || raw === 'moyen') return 'moyenne';
  if (raw === 'saturee' || raw === 'elevee' || raw === 'fort') return 'forte';

  // Si str_ageaffluence n'est pas explicite, calcul selon le temps estimé S2Q
  if (waitMinutes != null && Number.isFinite(Number(waitMinutes))) {
    const min = Number(waitMinutes);
    if (min <= 10) return 'fluide';
    if (min <= 25) return 'moyenne';
    return 'forte';
  }

  return raw || 'fluide';
}

/**
 * Convertit une valeur numérique API en nombre, ou null si absente/invalide.
 * @param {any} v
 * @returns {number|null}
 */
function toNumber(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Normalise une prestation brute de l'API (modèle plat, préfixes métier préservés).
 * @param {any} p
 */
function normalizePrestation(p) {
  return {
    presId: p.lg_presid != null ? String(p.lg_presid) : null,
    presName: p.str_presname ?? '',
    presType: p.str_prestype ?? '',
    agrType: p.str_agrtype ?? '',
    tppNbrePersAvt: toNumber(p.int_tppnbrepersavt),
    tppEstimationAttente: toNumber(p.int_tppestimationattente),
    presCapaciteGuichets: toNumber(p.num_prescapaciteguichets),
    presPression: toNumber(p.num_prespression),
    presAffluence: p.str_presaffluence ?? '',
  };
}

/**
 * Normalise une agence brute de l'API S2Q (agencesLive) vers le modèle frontend.
 * Contrat du 27/11/2026 : champs plats, str_ageville unique, opérateurs présents
 * distincts des capacités fractionnaires.
 * @param {any} a
 */
export function normalizeAgency(a) {
  const waitMin = toNumber(a.int_agewaitminutes);

  return {
    kind: 'agence',
    ageId: a.lg_ageid != null ? String(a.lg_ageid) : null,
    ageCode: a.str_agecode ?? '',
    ageDescription: a.str_agedescription ?? '',
    // str_ageville est l'unique champ de localisation administrative
    ageVille: a.str_ageville ?? '',
    ageLocalisation: a.str_agelocalisation ?? null,
    ageHours: a.str_agehours ?? '',
    ageOpenUntil: a.str_ageopenuntil ?? null,
    agePhone: a.str_agephone ?? '',
    ageStatus: a.str_agestatus ?? '',
    ageTotalWaiting: toNumber(a.int_agetotalwaiting),
    ageWaitMinutes: waitMin,
    ageWaitMinutesCaisse: toNumber(a.int_agewaitminutes_caisse),
    ageWaitMinutesGestionnaire: toNumber(a.int_agewaitminutes_gestionnaire),
    ageAffluence: computeAffluence(a.str_ageaffluence, waitMin),
    ageTrend: a.str_agetrend ?? '',
    ageOperateursPresents: toNumber(a.int_ageoperateurs_presents),
    ageOperateursCaisse: toNumber(a.int_ageoperateurs_caisse),
    ageOperateursGestionnaire: toNumber(a.int_ageoperateurs_gestionnaire),
    ageOperateursPolyvalents: toNumber(a.int_ageoperateurs_polyvalents),
    ageOperateursSansFamille: toNumber(a.int_ageoperateurs_sans_famille),
    ageWaitingCaisse: toNumber(a.int_agewaiting_caisse),
    ageWaitingGestionnaire: toNumber(a.int_agewaiting_gestionnaire),
    ageCapaciteCaisse: toNumber(a.num_agecapacite_caisse),
    ageCapaciteGestionnaire: toNumber(a.num_agecapacite_gestionnaire),
    ageLatitude: parseCoord(a.str_agelatitude, true),
    ageLongitude: parseCoord(a.str_agelongitude, false),
    prestations: (Array.isArray(a.prestations) ? a.prestations : []).map(normalizePrestation),
  };
}

/**
 * Convertit un booléen API (bln_*) en booléen JS.
 * Accepte true/false, 1/0, '1'/'0', 'true'/'false' — tolérant aux sérialisations du backend.
 * @param {any} v
 */
function toBool(v) {
  if (v === true || v === 1) return true;
  if (v === false || v === 0 || v == null) return false;
  const s = String(v).trim().toLowerCase();
  return s === '1' || s === 'true' || s === 'on' || s === 'oui';
}

/**
 * Normalise un GAB brut de l'API S2Q vers le modèle frontend (plat, préfixes métier).
 * Les GAB n'ont ni file d'attente ni affluence.
 * @param {any} g
 */
export function normalizeGab(g) {
  return {
    kind: 'gab',
    ageId: g.lg_ageid != null ? String(g.lg_ageid) : null,
    ageCode: g.str_agecode ?? '',
    ageDescription: g.str_agedescription ?? '',
    ageVille: g.str_ageville ?? '',
    ageLocalisation: g.str_agelocalisation ?? null,
    ageHours: g.str_agehours ?? '',
    ageOpenUntil: g.str_ageopenuntil ?? null,
    agePhone: g.str_agephone ?? '',
    ageStatus: g.str_agestatus ?? '',
    ageLatitude: parseCoord(g.str_agelatitude, true),
    ageLongitude: parseCoord(g.str_agelongitude, false),
    gabTerminalId: g.str_gabterminalid ?? '',
    gabType: g.str_gabtype ?? '',
    gabEtat: g.str_gabetat ?? '',
    gab24h: toBool(g.bln_gab24h),
    gabRetrait: toBool(g.bln_gabretrait),
    gabDepot: toBool(g.bln_gabdepot),
    gabPaiement: toBool(g.bln_gabpaiement),
    gabChange: toBool(g.bln_gabchange),
    gabDevises: g.str_gabdevises ?? '',
    gabMontantMax: toNumber(g.numeric_gabmontantmax),
    gabEmplacement: g.str_gabemplacement ?? '',
    gabContact: g.str_gabcontact ?? '',
    gabAccesPmr: toBool(g.bln_gabaccespmr),
    gabProchaineMaintenance: g.dt_gabprochainemaintenance ?? '',
  };
}

export const agencyService = {
  /**
   * Récupère la liste des agences avec leurs informations temps réel.
   * Route réelle : GET admin-service/public/agencesLive
   * La route n'est pas paginée : start/length ne sont plus envoyés.
   *
   * @param {{ searchValue?: string }} [options]
   * @returns {Promise<Array>}
   */
  async getAgencies({ searchValue = '' } = {}) {
    const response = await apiClient.get(`/${API_SERVICES.admin}/public/agencesLive`, {
      params: {
        lg_socid: SOC_ID,
        search_value: searchValue || undefined,
      },
    });
    return extractList(response).map(normalizeAgency);
  },

  /**
   * Récupère la liste des GAB (distributeurs automatiques) de la société.
   * Route réelle : GET configuration-service/public/agences?type=gab
   * Les GAB sont exclus d'agencesLive (pas de file d'attente).
   *
   * @param {{ searchValue?: string, start?: number, length?: number }} [options]
   * @returns {Promise<Array>}
   */
  async getGabs({ searchValue = '', start = 0, length = 100 } = {}) {
    const response = await apiClient.get(`/${API_SERVICES.configuration}/public/agences`, {
      params: {
        lg_socid: SOC_ID,
        type: 'gab',
        search_value: searchValue || undefined,
        start,
        length,
      },
    });
    const gabs = extractList(response).map(normalizeGab);
    if (gabs.length === 0) {
      console.warn("[agencyService] Aucun GAB retourné par l'API.");
    }
    return gabs;
  },
};

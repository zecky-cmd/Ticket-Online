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
 * Normalise une agence brute de l'API S2Q (agencesLive) vers le modèle du frontend.
 * @param {any} a
 */
function normalizeAgency(a) {
  const waitMin = a.int_agewaitminutes != null && a.int_agewaitminutes !== '' ? Number(a.int_agewaitminutes) : null;
  const affluence = computeAffluence(a.str_ageaffluence, waitMin);

  return {
    id: String(a.lg_ageid ?? ''),
    kind: 'agence',
    name: a.str_agedescription || '',
    district: a.str_agedistrict || '',
    commune: a.str_agecommune || '',
    address: a.str_agelocalisation || null,
    hours: a.str_agehours || '',
    openUntil: a.str_ageopenuntil || null,
    phone: a.str_agephone || '',
    status: a.str_agestatus || 'Ouvert',
    // Données temps réel : personnes en attente et durée estimée (source : agencesLive)
    waitingClients: a.int_agetotalwaiting ?? 0,       // int_agetotalwaiting — nombre de personnes en attente
    waitMinutes:    waitMin,                          // int_agewaitminutes   — temps estimé en minutes
    currentWaitTime: a.str_agecurrentwaittime || (waitMin != null ? `${waitMin} min` : '0 min'),
    countersActive: a.int_agecountersactive ?? 0,
    affluence,
    // Nouveaux indicateurs S2Q V3
    trend: a.str_agetrend || '',
    waitingClientsTpp: a.int_tppnbrepersavt ?? null,
    waitMinutesTpp: a.int_tppestimationattente ?? null,
    // Ventilation caisse / gestionnaire
    caisse: {
      waiting: a.int_agewaiting_caisse ?? null,
      waitMinutes: a.int_agewaitminutes_caisse ?? null,
      countersActive: a.int_agecountersactive_caisse ?? null,
      currentWaitTime: a.str_agecurrentwaittime_caisse || '',
    },
    gestionnaire: {
      waiting: a.int_agewaiting_gestionnaire ?? null,
      waitMinutes: a.int_agewaitminutes_gestionnaire ?? null,
      countersActive: a.int_agecountersactive_gestionnaire ?? null,
      currentWaitTime: a.str_agecurrentwaittime_gestionnaire || '',
    },
    // Détail par prestation
    prestations: (Array.isArray(a.prestations) ? a.prestations : []).map((p) => ({
      id: String(p.lg_presid ?? ''),
      name: p.str_presname || '',
      serviceType: String(p.str_prestype ?? ''),
      roleType: String(p.str_agrtype ?? ''),
      waiting: p.waiting ?? p.int_tppnbrepersavt ?? 0,
      waitMinutes: p.waitMinutes ?? p.int_tppestimationattente ?? null,
      countersActive: p.counters ?? null,
      pressure: p.pressure ?? null,
      affluence: p.affluence || '',
    })),
    lat: parseCoord(a.str_agelatitude, true),
    lng: parseCoord(a.str_agelongitude, false),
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
 * Normalise un GAB brut de l'API S2Q (configuration-service/public/agences?type=gab)
 * vers le modèle du frontend. Les GAB n'ont ni file d'attente ni affluence.
 * @param {any} g
 */
function normalizeGab(g) {
  return {
    id: String(g.lg_ageid ?? ''),
    kind: 'gab',
    name: g.str_agedescription || '',
    district: '',
    commune: g.str_ageville || '',
    address: g.str_agelocalisation || null,
    hours: '',
    openUntil: null,
    phone: '',
    status: '',
    // Pas de données temps réel pour un GAB
    waitingClients: null,
    waitMinutes: null,
    currentWaitTime: '',
    countersActive: null,
    affluence: '',
    trend: '',
    caisse: { waiting: null, waitMinutes: null, countersActive: null, currentWaitTime: '' },
    gestionnaire: { waiting: null, waitMinutes: null, countersActive: null, currentWaitTime: '' },
    prestations: [],
    // Champs spécifiques GAB
    terminalId: g.str_gabterminalid || '',
    type: g.str_gabtype || '',
    etat: g.str_gabetat || '',
    h24: toBool(g.bln_gab24h),
    retrait: toBool(g.bln_gabretrait),
    depot: toBool(g.bln_gabdepot),
    paiement: toBool(g.bln_gabpaiement),
    change: toBool(g.bln_gabchange),
    devises: g.str_gabdevises || '',
    montantMax: g.numeric_gabmontantmax != null ? Number(g.numeric_gabmontantmax) : null,
    emplacement: g.str_gabemplacement || '',
    contact: g.str_gabcontact || '',
    pmr: toBool(g.bln_gabaccespmr),
    prochaineMaintenance: g.dt_gabprochainemaintenance || '',
    lat: parseCoord(g.str_agelatitude, true),
    lng: parseCoord(g.str_agelongitude, false),
  };
}

/**
 * GAB de repli pour prévisualiser l'affichage (DEV uniquement).
 * Activé automatiquement lorsque l'API ne retourne AUCUN GAB enregistré.
 * ⚠️ À RETIRER dès que les premiers GAB seront réellement enregistrés côté backoffice.
 * Format : réponse brute de GET configuration-service/public/agences?type=gab.
 */
export const FALLBACK_GABS = [
  {
    lg_ageid: 'gab-demo-001',
    str_agetype: 'gab',
    str_agedescription: 'GAB Plateau — CC des Grâces',
    str_ageville: 'Abidjan',
    str_agelocalisation: 'Centre commercial des Grâces, Plateau',
    str_gabterminalid: 'ATM-0001',
    str_gabtype: 'multifonction',
    str_gabetat: 'en_service',
    bln_gab24h: 1,
    bln_gabretrait: 1,
    bln_gabdepot: 1,
    bln_gabpaiement: 1,
    bln_gabchange: 0,
    str_gabdevises: 'XOF, EUR, USD',
    numeric_gabmontantmax: 500000,
    str_gabemplacement: 'centre_commercial',
    str_gabcontact: '+225 27 20 00 00 01',
    bln_gabaccespmr: 1,
    dt_gabprochainemaintenance: '2026-12-10',
    str_agelatitude: '5.3210',
    str_agelongitude: '-4.0200',
  },
  {
    lg_ageid: 'gab-demo-002',
    str_agetype: 'gab',
    str_agedescription: 'GAB Cocody — II Plateaux',
    str_ageville: 'Abidjan',
    str_agelocalisation: 'Carrefour II Plateaux, Cocody',
    str_gabterminalid: 'ATM-0002',
    str_gabtype: 'retrait',
    str_gabetat: 'en_service',
    bln_gab24h: 1,
    bln_gabretrait: 1,
    bln_gabdepot: 0,
    bln_gabpaiement: 0,
    bln_gabchange: 0,
    str_gabdevises: 'XOF',
    numeric_gabmontantmax: 400000,
    str_gabemplacement: 'route',
    str_gabcontact: '+225 27 20 00 00 02',
    bln_gabaccespmr: 1,
    dt_gabprochainemaintenance: '2027-01-15',
    str_agelatitude: '5.3630',
    str_agelongitude: '-3.9760',
  },
  {
    lg_ageid: 'gab-demo-003',
    str_agetype: 'gab',
    str_agedescription: 'GAB Marcory — Zone 4',
    str_ageville: 'Abidjan',
    str_agelocalisation: 'Boulevard de Marseille, Marcory Zone 4',
    str_gabterminalid: 'ATM-0003',
    str_gabtype: 'depot',
    str_gabetat: 'maintenance',
    bln_gab24h: 0,
    bln_gabretrait: 1,
    bln_gabdepot: 1,
    bln_gabpaiement: 0,
    bln_gabchange: 0,
    str_gabdevises: 'XOF',
    numeric_gabmontantmax: 300000,
    str_gabemplacement: 'agence',
    str_gabcontact: '+225 27 20 00 00 03',
    bln_gabaccespmr: 0,
    dt_gabprochainemaintenance: '2026-11-28',
    str_agelatitude: '5.3030',
    str_agelongitude: '-3.9830',
  },
  {
    lg_ageid: 'gab-demo-004',
    str_agetype: 'gab',
    str_agedescription: 'GAB Aéroport FHB',
    str_ageville: 'Abidjan',
    str_agelocalisation: 'Aéroport international Félix Houphouët-Boigny',
    str_gabterminalid: 'ATM-0004',
    str_gabtype: 'change',
    str_gabetat: 'en_service',
    bln_gab24h: 1,
    bln_gabretrait: 1,
    bln_gabdepot: 0,
    bln_gabpaiement: 1,
    bln_gabchange: 1,
    str_gabdevises: 'XOF, EUR, USD, GBP',
    numeric_gabmontantmax: 800000,
    str_gabemplacement: 'aeroport',
    str_gabcontact: '+225 27 20 00 00 04',
    bln_gabaccespmr: 1,
    dt_gabprochainemaintenance: '2026-12-20',
    str_agelatitude: '5.2610',
    str_agelongitude: '-3.9260',
  },
  {
    lg_ageid: 'gab-demo-005',
    str_agetype: 'gab',
    str_agedescription: 'GAB Treichville — Marché',
    str_ageville: 'Abidjan',
    str_agelocalisation: 'Marché de Treichville',
    str_gabterminalid: 'ATM-0005',
    str_gabtype: 'retrait',
    str_gabetat: 'panne',
    bln_gab24h: 0,
    bln_gabretrait: 1,
    bln_gabdepot: 0,
    bln_gabpaiement: 0,
    bln_gabchange: 0,
    str_gabdevises: 'XOF',
    numeric_gabmontantmax: 250000,
    str_gabemplacement: 'marche',
    str_gabcontact: '+225 27 20 00 00 05',
    bln_gabaccespmr: 0,
    dt_gabprochainemaintenance: null,
    str_agelatitude: '5.2970',
    str_agelongitude: '-4.0030',
  },
  {
    lg_ageid: 'gab-demo-006',
    str_agetype: 'gab',
    str_agedescription: 'GAB Yopougon — Niangon',
    str_ageville: 'Abidjan',
    str_agelocalisation: 'Carrefour Niangon Sud, Yopougon',
    str_gabterminalid: 'ATM-0006',
    str_gabtype: 'multifonction',
    str_gabetat: 'hors_service',
    bln_gab24h: 0,
    bln_gabretrait: 1,
    bln_gabdepot: 1,
    bln_gabpaiement: 1,
    bln_gabchange: 0,
    str_gabdevises: 'XOF, EUR',
    numeric_gabmontantmax: 350000,
    str_gabemplacement: 'centre_commercial',
    str_gabcontact: '+225 27 20 00 00 06',
    bln_gabaccespmr: 1,
    dt_gabprochainemaintenance: '2026-11-30',
    str_agelatitude: '5.3500',
    str_agelongitude: '-4.0780',
  },
  {
    lg_ageid: 'gab-demo-007',
    str_agetype: 'gab',
    str_agedescription: 'GAB Abobo — Gare',
    str_ageville: 'Abidjan',
    str_agelocalisation: 'Gare d\'Abobo',
    str_gabterminalid: 'ATM-0007',
    str_gabtype: 'paiement',
    str_gabetat: 'ferme',
    bln_gab24h: 0,
    bln_gabretrait: 0,
    bln_gabdepot: 0,
    bln_gabpaiement: 1,
    bln_gabchange: 0,
    str_gabdevises: 'XOF',
    numeric_gabmontantmax: 200000,
    str_gabemplacement: 'autre',
    str_gabcontact: '+225 27 20 00 00 07',
    bln_gabaccespmr: 0,
    dt_gabprochainemaintenance: null,
    str_agelatitude: '5.4160',
    str_agelongitude: '-4.0200',
  },
];

export const agencyService = {
  /**
   * Récupère la liste des agences avec leurs informations temps réel.
   * Route réelle : GET admin-service/public/agencesLive
   *
   * @param {{ searchValue?: string, start?: number, length?: number }} [options]
   * @returns {Promise<Array>}
   */
  async getAgencies({ searchValue = '', start = 0, length = 100 } = {}) {
    const response = await apiClient.get(`/${API_SERVICES.admin}/public/agencesLive`, {
      params: {
        lg_socid: SOC_ID,
        search_value: searchValue || undefined,
        start,
        length,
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
    // Aucun GAB enregistré côté backoffice : GAB de démonstration pour la prévisualisation.
    // À retirer dès que de vrais GAB existeront.
    if (gabs.length === 0) {
      console.warn(
        "[agencyService] Aucun GAB retourné par l'API — utilisation des GAB de démonstration (FALLBACK_GABS)."
      );
      return FALLBACK_GABS.map(normalizeGab);
    }
    return gabs;
  },
};

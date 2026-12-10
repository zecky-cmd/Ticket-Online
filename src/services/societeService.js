import { apiClient } from './api';
import { API_SERVICES, SOC_CODE } from './serveur';
import { extractData } from './apiHelpers';

/** Convertit une valeur en nombre, ou null (valeurs null préservées). */
function toNumberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Normalise une réponse société brute vers le modèle frontend (REGLE.md).
 * - Préfixes techniques supprimés, préfixe métier `soc` conservé.
 * - Valeurs `null` préservées.
 *
 * @param {any} raw
 */
export function normalizeSociete(raw = {}) {
  return {
    socId: raw.lg_socid != null ? String(raw.lg_socid) : null,
    socName: raw.str_socname ?? null,
    socDescription: raw.str_socdescription ?? null,
    socCode: raw.str_soccode ?? null,
    socLogo: raw.str_soclogo ?? null,
    logoUrl: raw.logo_url ?? null,
    logoBase64: raw.logo_base64 ?? null,
    socPaysId: raw.lg_socpaysid != null ? String(raw.lg_socpaysid) : null,
    socAddress: raw.str_socaddress ?? null,
    socMail: raw.str_socmail ?? null,
    socPhone: raw.str_socphone ?? null,
    socLienApp: raw.str_soclienapp ?? null,
    socSlogan: raw.str_socslogan ?? null,
    socColor: raw.str_soccolor ?? null,
    socLogoSec: raw.str_soclogosec ?? null,
    socSong: raw.str_socsong ?? null,
    socModeAuth: raw.str_socmodeauth ?? null,
    socNbreReservDay: toNumberOrNull(raw.int_socnbrereservday),
  };
}

/**
 * Service de récupération de la configuration de la société / client.
 * La normalisation est effectuée ici (frontière backend → frontend).
 */
export const societeService = {
  /**
   * Récupère les informations de la société par son code (ex: 'CI092').
   * Route réelle : GET configuration-service/societe/getSocieteByCode?str_soccode=CI092
   *
   * @param {string} [code] - Code société (par défaut SOC_CODE de siteConfig)
   * @returns {Promise<Object|null>} Modèle société normalisé (socId, socName, ...)
   */
  async getSocieteByCode(code = SOC_CODE) {
    if (!code) return null;
    const response = await apiClient.get(`/${API_SERVICES.configuration}/societe/getSocieteByCode`, {
      params: { str_soccode: code },
    });
    const data = extractData(response);
    return data ? normalizeSociete(data) : null;
  },
};

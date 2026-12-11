import { apiClient } from './api';
import { API_SERVICES } from './serveur';
import { extractList } from './apiHelpers';

/**
 * Résout le type de prestation lisible : "1" = caisse, sinon gestionnaire.
 * @param {string|number} [strPresType]
 */
function resolveType(strPresType) {
  return String(strPresType) === '1' ? 'caisse' : 'gestionnaire';
}

/**
 * Normalise une prestation brute (modèle plat, préfixes métier préservés).
 * @param {any} p
 */
export function normalizePrestation(p) {
  return {
    presId: p.lg_presid != null ? String(p.lg_presid) : null,
    presName: p.str_presname ?? '',
    presDescription: p.str_presdescription ?? '',
    // Alias API : URL dédiée, nom de fichier ou URL générique
    presImageUrl: p.str_presimageurl || p.str_presimage || p.urlImage || p.image || null,
    presType: resolveType(p.str_prestype),
  };
}

/**
 * Normalise un service brut du catalogue.
 * @param {any} s
 */
export function normalizeService(s) {
  return {
    serId: s.lg_serid != null ? String(s.lg_serid) : null,
    serName: s.str_sername ?? '',
    serDescription: s.str_serdescription ?? '',
    // Alias API : URL dédiée, nom de fichier ou URL générique
    serImageUrl: s.str_serimageurl || s.str_serimage || s.urlImage || s.image || null,
    presType: resolveType(s.str_prestype),
  };
}

export const catalogService = {
  /**
   * Récupère le catalogue (services + prestations) d'une agence.
   * Route réelle : GET parametre-service/public/agenceprestations
   *
   * @param {number|string} lgAgeid
   * @returns {Promise<Array>}
   */
  async getAgencyPrestations(lgAgeid) {
    const response = await apiClient.get(`/${API_SERVICES.parametre}/public/agenceprestations`, {
      params: { lg_ageid: String(lgAgeid), lang: 'fr' },
    });
    return extractList(response).map((group) => ({
      ...normalizeService(group.service || {}),
      prestations: (group.prestations || []).map(normalizePrestation),
    }));
  },
};

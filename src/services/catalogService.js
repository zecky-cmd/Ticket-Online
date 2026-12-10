import { apiClient } from './api';
import { API_SERVICES } from './serveur';
import { extractList } from './apiHelpers';

/**
 * Résout le type de service/prestation : "1" = caisse, sinon gestionnaire.
 * @param {string|number} [strPrestype]
 */
function resolveType(strPrestype) {
  return String(strPrestype) === '1' ? 'caisse' : 'gestionnaire';
}

function normalizePrestation(p) {
  return {
    id: String(p.lg_presid ?? p.id ?? ''),
    name: p.str_presname || p.name || '',
    description: p.str_presdescription || p.description || '',
    // Alias API : URL dédiée, nom de fichier ou URL générique
    image: p.str_presimageurl || p.str_presimage || p.urlImage || p.image || null,
    serviceType: resolveType(p.str_prestype ?? p.serviceType),
  };
}

function normalizeService(s) {
  return {
    id: String(s.lg_serid ?? s.id ?? ''),
    name: s.str_sername || s.name || '',
    description: s.str_serdescription || s.description || '',
    // Alias API : URL dédiée, nom de fichier ou URL générique
    image: s.str_serimageurl || s.str_serimage || s.urlImage || s.image || null,
    serviceType: resolveType(s.str_prestype ?? s.serviceType),
    prestations: (s.prestations || []).map(normalizePrestation),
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

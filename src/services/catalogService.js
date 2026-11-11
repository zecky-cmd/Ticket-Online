import { apiClient } from './api';
import { API_SERVICES, USE_MOCK, MOCK_DELAY } from './serveur';
import { MOCK_AGENCY_PRESTATIONS } from '../mocks/catalogMock';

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
    image: p.str_presimageurl || p.urlImage || p.image || null,
    serviceType: resolveType(p.str_prestype ?? p.serviceType),
  };
}

function normalizeService(s) {
  return {
    id: String(s.lg_serid ?? s.id ?? ''),
    name: s.str_sername || s.name || '',
    description: s.str_serdescription || s.description || '',
    image: s.str_serimageurl || s.urlImage || s.image || null,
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
    // ── MODE DÉMONSTRATION : backend indisponible → catalogue local ──
    if (USE_MOCK) {
      await MOCK_DELAY(350);
      return MOCK_AGENCY_PRESTATIONS.map((group) => ({
        ...normalizeService(group.service || {}),
        prestations: (group.prestations || []).map(normalizePrestation),
      }));
    }

    const response = await apiClient.get(`/${API_SERVICES.parametre}/public/agenceprestations`, {
      params: { lg_ageid: String(lgAgeid), lang: 'fr' },
    });
    const list = response.data?.data || response.data || [];
    return (Array.isArray(list) ? list : []).map((group) => ({
      ...normalizeService(group.service || {}),
      prestations: (group.prestations || []).map(normalizePrestation),
    }));
  },
};

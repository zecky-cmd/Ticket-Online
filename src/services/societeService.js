import { apiClient } from './api';
import { API_SERVICES, SOC_CODE } from './serveur';
import { extractData } from './apiHelpers';

/**
 * Service de récupération de la configuration de la société / client
 */
export const societeService = {
  /**
   * Récupère les informations de la société par son code (ex: 'CI092').
   * Route réelle : GET configuration-service/societe/getSocieteByCode?str_soccode=CI092
   *
   * @param {string} [code] - Code société (par défaut SOC_CODE de siteConfig)
   * @returns {Promise<any>} Données de la société
   */
  async getSocieteByCode(code = SOC_CODE) {
    if (!code) return null;
    const response = await apiClient.get(`/${API_SERVICES.configuration}/societe/getSocieteByCode`, {
      params: { str_soccode: code },
    });
    const data = extractData(response) || response?.data?.data || null;
    return data;
  },
};

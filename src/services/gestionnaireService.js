import { apiClient } from './api';
import { API_SERVICES } from './serveur';
import { extractList } from './apiHelpers';

function normalizeGestionnaire(g) {
  // ⚠️ L'endpoint /public/gestionnaires ne renvoie PAS lg_utiid :
  // le seul identifiant unique est manager_token.
  const uniqueId = g.lg_utiid ?? g.manager_token ?? g.id ?? '';
  return {
    id: String(uniqueId),
    usrid: String(g.lg_usrid ?? ''),
    managerToken: g.manager_token || '',
    name: g.str_utifirstlastname || g.name || '',
    role: g.str_rollibelle || g.role || '',
    typeRole: g.type_role_libelle || g.str_agrtypelibelle || '',
    pic: g.str_utipic || null,
  };
}

export const gestionnaireService = {
  /**
   * Récupère la liste des gestionnaires disponibles pour une prestation d'une agence.
   * Route réelle : GET admin-service/public/gestionnaires
   *
   * @param {number|string} lgAgeid
   * @param {number|string} lgPresid
   * @param {string} [date] - Date du rendez-vous (YYYY-MM-DD) : filtre les absences
   * @returns {Promise<Array>}
   */
  async getGestionnaires(lgAgeid, lgPresid, date) {
    const response = await apiClient.get(`/${API_SERVICES.admin}/public/gestionnaires`, {
      params: {
        lg_ageid: String(lgAgeid),
        lg_presid: String(lgPresid),
        ...(date ? { date } : {}),
      },
    });
    return extractList(response).map(normalizeGestionnaire);
  },

  /**
   * Liste des gestionnaires avec l'option "Sans préférence" (attribution automatique).
   *
   * @param {number|string} lgAgeid
   * @param {number|string} lgPresid
   * @param {string} [date] - Date du rendez-vous (YYYY-MM-DD)
   * @returns {Promise<Array>}
   */
  async getGestionnairesWithAuto(lgAgeid, lgPresid, date) {
    const list = await this.getGestionnaires(lgAgeid, lgPresid, date);
    return [
      {
        id: 'auto',
        usrid: '',
        managerToken: '',
        name: 'Sans préférence (Premier gestionnaire disponible)',
        role: 'Attribution automatique',
        typeRole: '',
        pic: null,
        isAuto: true,
      },
      ...list,
    ];
  },
};

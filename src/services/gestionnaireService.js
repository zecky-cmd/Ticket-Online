import { apiClient } from './api';
import { API_SERVICES, SOC_ID } from './serveur';
import { extractList, extractData } from './apiHelpers';

function normalizeGestionnaire(g) {
  // L'endpoint /public/gestionnaires ne renvoie PAS lg_utiid :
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
    waiting: null,
    waitMinutes: null,
    waitTimeStr: '',
  };
}

export const gestionnaireService = {
  /**
   * Récupère la file d'attente d'un gestionnaire.
   * Route réelle : GET admin-service/public/gestionnaires/fileAttente
   *
   * @param {string} managerToken
   * @param {number|string} [lgAgeid]
   * @returns {Promise<{ waiting: number, waitMinutes: number, waitTimeStr: string } | null>}
   */
  async getGestionnaireFileAttente(managerToken, lgAgeid) {
    if (!managerToken) return null;
    try {
      const response = await apiClient.get(`/${API_SERVICES.admin}/public/gestionnaires/fileAttente`, {
        params: {
          manager_token: managerToken,
          lg_socid: SOC_ID,
          ...(lgAgeid ? { lg_ageid: String(lgAgeid) } : {}),
        },
      });
      const data = extractData(response) || response?.data?.data || null;
      if (!data) return null;
      return {
        waiting: data.nombre_personnes != null ? Number(data.nombre_personnes) : 0,
        waitMinutes: data.temps_attente_global_minutes != null ? Number(data.temps_attente_global_minutes) : 0,
        waitTimeStr: data.temps_attente_global || '',
      };
    } catch (err) {
      console.warn(`Impossible de récupérer la file d'attente pour le gestionnaire (${managerToken}):`, err);
      return null;
    }
  },

  /**
   * Récupère la liste des gestionnaires disponibles pour une prestation d'une agence,
   * enrichie avec leur file d'attente globale temps réel.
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
    const rawList = extractList(response).map(normalizeGestionnaire);

    // Enrichissement en parallèle avec les indicateurs de file d'attente
    const enrichedList = await Promise.all(
      rawList.map(async (g) => {
        if (!g.managerToken) return g;
        try {
          const queue = await this.getGestionnaireFileAttente(g.managerToken, lgAgeid);
          return {
            ...g,
            waiting: queue?.waiting ?? null,
            waitMinutes: queue?.waitMinutes ?? null,
            waitTimeStr: queue?.waitTimeStr ?? '',
          };
        } catch {
          return g;
        }
      })
    );

    return enrichedList;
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
        waiting: null,
        waitMinutes: null,
      },
      ...list,
    ];
  },
};

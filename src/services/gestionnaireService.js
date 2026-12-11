import { apiClient } from './api';
import { API_SERVICES, SOC_ID } from './serveur';
import { extractList, extractData } from './apiHelpers';

/**
 * Normalise la file d'attente d'un gestionnaire (modèle frontend).
 * @param {any} data
 */
function normalizeFileAttente(data) {
  if (!data) return null;
  return {
    nombrePersonnes: data.nombre_personnes != null ? Number(data.nombre_personnes) : 0,
    tempsAttenteGlobalMinutes:
      data.temps_attente_global_minutes != null
        ? Number(data.temps_attente_global_minutes)
        : null,
    tempsAttenteGlobal: data.temps_attente_global ?? '',
  };
}

/**
 * Normalise un gestionnaire brut.
 * L'endpoint /public/gestionnaires ne renvoie PAS lg_utiid : le seul
 * identifiant unique est manager_token.
 * @param {any} g
 */
export function normalizeGestionnaire(g) {
  return {
    utiId: g.lg_utiid != null ? String(g.lg_utiid) : null,
    usrId: g.lg_usrid != null ? String(g.lg_usrid) : null,
    managerToken: g.manager_token ?? '',
    utiFirstLastname: g.str_utifirstlastname ?? '',
    rolLibelle: g.str_rollibelle ?? '',
    typeRoleLibelle: g.type_role_libelle ?? '',
    agrTypeLibelle: g.str_agrtypelibelle ?? '',
    utiPic: g.str_utipic ?? null,
    fileAttente: null,
  };
}

export const gestionnaireService = {
  /**
   * Récupère la file d'attente d'un gestionnaire.
   * Route réelle : GET admin-service/public/gestionnaires/fileAttente
   *
   * @param {string} managerToken
   * @param {number|string} [lgAgeid]
   * @returns {Promise<{ nombrePersonnes: number, tempsAttenteGlobalMinutes: number|null, tempsAttenteGlobal: string } | null>}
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
      return normalizeFileAttente(data);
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
    return Promise.all(
      rawList.map(async (g) => {
        if (!g.managerToken) return g;
        try {
          const fileAttente = await this.getGestionnaireFileAttente(g.managerToken, lgAgeid);
          return { ...g, fileAttente };
        } catch {
          return g;
        }
      })
    );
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
        utiId: null,
        usrId: '',
        managerToken: '',
        utiFirstLastname: 'Sans préférence (Premier gestionnaire disponible)',
        rolLibelle: 'Attribution automatique',
        typeRoleLibelle: '',
        agrTypeLibelle: '',
        utiPic: null,
        fileAttente: null,
        isAuto: true,
      },
      ...list,
    ];
  },
};

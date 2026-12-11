import { apiClient } from './api';
import { CONFIGURATION_BASEURL, SOC_ID, API_SERVICES } from './serveur';
import { extractData, extractList } from './apiHelpers';

/**
 * Construit l'URL d'image d'une émoticône :
 * 1. `str_satisimg_url` si l'API la fournit ;
 * 2. sinon reconstruction depuis le nom de fichier `str_satisimg` via medias/getFile (comme la borne).
 */
function buildEmoticonImageUrl(item) {
  if (item.str_satisimg_url) return item.str_satisimg_url;
  if (item.str_satisimg) {
    return `/parametre-service/medias/getFile?filename=${encodeURIComponent(item.str_satisimg)}`;
  }
  return '';
}

/**
 * Normalise une émoticône de satisfaction.
 * @param {any} item
 */
export function normalizeSatisfaction(item = {}) {
  return {
    satisId: item.lg_satisid != null ? String(item.lg_satisid) : null,
    satisLib: item.str_satislib ?? '',
    satisImg: item.str_satisimg ?? '',
    satisImgUrl: item.str_satisimg_url ?? '',
    // URL affichable dérivée (chemin medias/getFile ou URL fournie)
    satisImageUrl: buildEmoticonImageUrl(item),
    satisColor: item.str_satiscolor ?? null,
    satisColorSec: item.str_satiscolorsec ?? null,
    satisOrdre: Number(item.int_satisordre) || 0,
    satisNote: Number(item.int_satisnote) || 0,
  };
}

/**
 * Normalise un justificatif de satisfaction.
 * @param {any} j
 */
export function normalizeJustificatif(j = {}) {
  const description = j.str_jusdescription ?? '';
  return {
    jusId: j.lg_jusid != null ? String(j.lg_jusid) : null,
    jusDescription: description,
    jusEstAutre: j.str_jusestautre === 'enable' || description.toLowerCase().trim() === 'autre',
    jusOrdre: Number(j.int_jusordre) || 0,
  };
}

/** Résout l'URL complète d'une image d'émoticône retournée par l'API. */
export function resolveSatisfactionImageUrl(rawUrl) {
  if (!rawUrl) return '';
  if (/^(https?:|\/\/|data:|blob:)/i.test(rawUrl)) return rawUrl;
  const base = (CONFIGURATION_BASEURL || '').replace(/\/+$/, '');
  const cleanPath = rawUrl.startsWith('/') ? rawUrl.slice(1) : rawUrl;
  return `${base}/${cleanPath}`;
}

export const satisfactionService = {
  /**
   * Liste des émoticônes de satisfaction du groupe actif.
   * Route réelle : GET parametre-service/satisfaction/listSatisfaction
   */
  async getSatisfactions() {
    const response = await apiClient.get(`/${API_SERVICES.parametre}/satisfaction/listSatisfaction`, {
      params: { lg_socid: SOC_ID, search_value: '', start: 0, length: 100, active_group: true },
    });
    return extractList(response)
      .map(normalizeSatisfaction)
      .sort((a, b) => a.satisOrdre - b.satisOrdre);
  },

  /**
   * Liste des justificatifs d'une émoticône.
   * Route réelle : GET parametre-service/justificatif/listJustificatif
   */
  async getJustificatifs(lgSatisid) {
    const response = await apiClient.get(`/${API_SERVICES.parametre}/justificatif/listJustificatif`, {
      params: { lg_socid: SOC_ID, lg_satisid: String(lgSatisid), length: 10000 },
    });
    return extractList(response)
      .map(normalizeJustificatif)
      .sort((a, b) => a.jusOrdre - b.jusOrdre);
  },

  /**
   * Enregistre (ou met à jour via lg_satvid) le vote de satisfaction.
   * Le payload d'entrée utilise le contrat API (snake_case).
   * Route réelle : POST parametre-service/satisfaction/saveVote
   *
   * @param {Object} payload
   * @param {string} payload.lg_ageid - Agence choisie
   * @param {string} payload.lg_serid
   * @param {string} payload.lg_presid
   * @param {string} payload.lg_satisid
   * @param {number} [payload.int_npsnote] - note de recommandation 0-10
   * @param {string} [payload.lg_jusid] - justificatif unique
   * @param {string} [payload.str_satvautre] - commentaire libre
   * @param {string} [payload.lg_satvid] - ID du vote à mettre à jour
   * @param {Object} [payload.clientInfo] - { nom, prenoms, tel, email }
   * @returns {Promise<{ success: boolean, satvId: string|null }>}
   */
  async saveVote(payload = {}) {
    const body = {
      str_satvsource: 'SERVICE_PRESTATION',
      lg_socid: SOC_ID,
      lg_ageid: payload.lg_ageid || undefined,
      lg_serid: payload.lg_serid || undefined,
      lg_presid: payload.lg_presid || undefined,
      lg_satisid: payload.lg_satisid || undefined,
    };

    if (payload.int_npsnote !== null && payload.int_npsnote !== undefined) {
      body.int_npsnote = Number(payload.int_npsnote);
    }
    if (payload.lg_jusid) body.lg_jusid = payload.lg_jusid;
    if (payload.str_satvautre && payload.str_satvautre.trim()) body.str_satvautre = payload.str_satvautre.trim();
    if (payload.lg_satvid) body.lg_satvid = payload.lg_satvid;

    const ci = payload.clientInfo || {};
    if (ci.nom) body.str_nomcli = ci.nom;
    if (ci.prenoms) body.str_prenomcli = ci.prenoms;
    if (ci.tel) body.str_telcli = ci.tel;
    if (ci.email) body.str_emailcli = ci.email;

    const response = await apiClient.post(`/${API_SERVICES.parametre}/satisfaction/saveVote`, body);
    const data = extractData(response);

    return {
      success: true,
      satvId: data?.lg_satvid != null ? String(data.lg_satvid) : payload.lg_satvid || null,
    };
  },
};

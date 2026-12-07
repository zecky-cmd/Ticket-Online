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

function normalizeSatisfaction(item) {
  return {
    id: String(item.lg_satisid ?? item.id ?? ''),
    label: item.str_satislib || item.label || '',
    image: buildEmoticonImageUrl(item),
    color: item.str_satiscolor || '#64748b',
    colorSec: item.str_satiscolorsec || '#f8fafc',
    order: Number(item.int_satisordre ?? item.order) || 0,
    note: Number(item.int_satisnote ?? item.note) || 0,
  };
}

function normalizeJustificatif(j) {
  const label = j.str_jusdescription || j.label || '';
  return {
    id: String(j.lg_jusid ?? j.id ?? ''),
    label,
    isAutre: j.str_jusestautre === 'enable' || label.toLowerCase().trim() === 'autre',
    order: Number(j.int_jusordre ?? j.order) || 0,
  };
}

/** Résout l'URL complète d'une image d'émoticône retournée par l'API */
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
      .sort((a, b) => a.order - b.order);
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
      .sort((a, b) => a.order - b.order);
  },

  /**
   * Enregistre (ou met à jour via lg_satvid) le vote de satisfaction.
   * Route réelle : POST parametre-service/satisfaction/saveVote
   *
   * @param {Object} payload
   * @param {string} payload.lg_ageid - Agence choisie (obligatoire pour SERVICE_PRESTATION)
   * @param {string} payload.lg_serid
   * @param {string} payload.lg_presid
   * @param {string} payload.lg_satisid
   * @param {number} [payload.int_npsnote] - note de recommandation 0-10
   * @param {string} [payload.lg_jusid] - justificatif unique
   * @param {string} [payload.str_satvautre] - commentaire libre
   * @param {string} [payload.lg_satvid] - ID du vote à mettre à jour
   * @param {Object} [payload.clientInfo] - { nom, prenoms, tel, email }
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
      voteId: data?.lg_satvid || payload.lg_satvid || null,
      data,
    };
  },
};

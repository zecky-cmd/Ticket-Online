import { apiClient } from './api';
import { API_SERVICES } from './serveur';
import { extractData } from './apiHelpers';

/** Convertit un booléen API (bln_*) en booléen JS. */
function toBool(v) {
  if (v === true || v === 1) return true;
  if (v === false || v === 0 || v == null) return false;
  const s = String(v).trim().toLowerCase();
  return s === '1' || s === 'true' || s === 'on' || s === 'oui';
}

/**
 * Normalise la réponse de création d'un rendez-vous (REGLE.md).
 * @param {any} data - Payload `data` de la réponse API
 * @param {Object} context - Objets normalisés envoyés à la création
 */
export function normalizeTicketResponse(data = {}, context = {}) {
  const {
    agency,
    service,
    prestation,
    gestionnaire,
    timeslot,
    isClient = false,
    accountNumber = '',
    fullName,
    lastName,
    firstName,
    phoneNumber,
    email,
  } = context;

  const resolvedFullName = fullName || [lastName, firstName].filter(Boolean).join(' ') || 'Client';

  return {
    ticId: data.lg_ticid != null ? String(data.lg_ticid) : null,
    rdvId: data.lg_rdvid != null ? String(data.lg_rdvid) : null,
    ticNumero: data.str_ticnumero ?? '',
    ageDescription: data.str_agedescription || agency?.ageDescription || '',
    serName: data.str_sername || service?.serName || '',
    presName: data.str_presname || prestation?.presName || '',
    gestionnaireLabel: gestionnaire?.isAuto
      ? 'Premier disponible (Attribution auto)'
      : gestionnaire?.utiFirstLastname || '',
    isClient: Boolean(isClient),
    accountNumber: isClient ? accountNumber : '',
    rdvDate: data.dt_rdv || timeslot?.date || '',
    hrDebut: data.hr_debut ? String(data.hr_debut).slice(0, 5) : timeslot?.time || '',
    hrFin: data.hr_fin ? String(data.hr_fin).slice(0, 5) : '',
    rdvStatut: data.str_rdvstatut || 'pending',
    createdDate: data.dt_created ?? null,
    qrCodeDataUrl: data.qr_code_data_url ?? '',
    qrCodeContent: data.qr_code_content ?? '',
    // Libellé d'affichage dérivé
    appointmentLabel:
      data.dt_rdv && data.hr_debut
        ? `${data.dt_rdv} à ${String(data.hr_debut).slice(0, 5)}`
        : timeslot?.date && timeslot?.time
          ? `${timeslot.day || timeslot.date} à ${timeslot.time}`
          : 'Créneau à confirmer',
    fullName: resolvedFullName,
    phoneNumber: phoneNumber || '',
    email: email || '',
  };
}

/**
 * Normalise le challenge captcha renvoyé par l'API.
 * @param {any} data
 */
export function normalizeCaptcha(data = {}) {
  return {
    captchaToken: data.captcha_token ?? '',
    captchaImage: data.captcha_image ?? '',
    captchaMimeType: data.captcha_mime_type ?? 'image/svg+xml',
    expiresIn: Number(data.expires_in) || 300,
    instructions: data.instructions ?? "Recopiez les caractères affichés dans l'image.",
  };
}

/**
 * Normalise la disponibilité d'une journée.
 * @param {any} data
 * @param {string} [fallbackDate]
 */
export function normalizeAvailabilities(data = {}, fallbackDate = '') {
  const heureOuverture = data.hr_ouverture ?? '';
  const heureFermeture = data.hr_fermeture ?? '';

  return {
    date: data.dt_date || fallbackDate,
    isFerie: toBool(data.bln_ferie),
    isGestionnaireAbsent: toBool(data.bln_gestionnaire_absent),
    ferieLibelle: data.jour_ferie?.str_jflibelle ?? '',
    heureOuverture,
    heureFermeture,
    // Heures absentes = agence fermée / horaires non configurés ce jour-là.
    isClosed: !heureOuverture || !heureFermeture,
  };
}

/**
 * Service Métier : Gestion des Tickets / Rendez-vous en ligne S2Q.
 * Les payloads d'entrée respectent le contrat API (snake_case) ;
 * les résultats sont normalisés vers le modèle frontend camelCase.
 */
export const ticketService = {
  /**
   * Crée une demande de rendez-vous (ticket) en ligne.
   * Route réelle : POST admin-service/public/rendezvous
   *
   * @param {Object} [payload]
   * @param {any} [payload.agency] - Agence normalisée (ageId, ageDescription…)
   * @param {any} [payload.service] - Service du catalogue (serId, serName…)
   * @param {any} [payload.prestation] - Prestation (presId, presName…)
   * @param {any} [payload.gestionnaire] - Gestionnaire (usrId, utiFirstLastname, isAuto)
   * @param {any} [payload.timeslot] - { day, date, time }
   * @param {boolean} [payload.isClient] - Client existant ou non
   * @param {string} [payload.accountNumber] - Numéro de compte client
   * @param {string} [payload.fullName] - Nom complet du client
   * @param {string} [payload.lastName] - Nom de famille
   * @param {string} [payload.firstName] - Prénoms
   * @param {string} [payload.phoneNumber] - Téléphone du client
   * @param {string} [payload.email] - Email du client
   * @returns {Promise<any>} Demande de rendez-vous normalisée
   */
  async createTicket(payload = {}) {
    const {
      agency,
      service,
      prestation,
      gestionnaire,
      timeslot,
      isClient = false,
      accountNumber = '',
      fullName,
      lastName,
      firstName,
      phoneNumber,
      email,
      captchaToken = '',
      captchaAnswer = '',
    } = payload;

    // Payload conforme au contrat backend S2Q (POST /rendezvous)
    const body = {
      lg_ageid: String(agency?.ageId ?? ''),
      lg_presid: String(prestation?.presId ?? ''),
      manager_token: String(gestionnaire?.managerToken ?? gestionnaire?.usrId ?? ''),
      captcha_token: captchaToken,
      captcha_answer: String(captchaAnswer).trim(),
      int_ticclient: isClient ? '1' : '0',
      timeslot: {
        day: timeslot?.day || '',
        date: timeslot?.date || '',
        time: timeslot?.time || '',
      },
      serviceName: prestation?.presName || '',
      str_ncompteclient: isClient ? accountNumber : '',
      str_ticemail: email || '',
      str_ticlangueclient: 'fr',
      str_ticnom: lastName || '',
      str_ticprenoms: firstName || '',
      str_ticphone: phoneNumber || '',
    };

    const response = await apiClient.post(`/${API_SERVICES.admin}/public/rendezvous`, body);
    const data = extractData(response) || {};

    return normalizeTicketResponse(data, {
      agency,
      service,
      prestation,
      gestionnaire,
      timeslot,
      isClient,
      accountNumber,
      fullName,
      lastName,
      firstName,
      phoneNumber,
      email,
    });
  },

  /**
   * CAPTCHA étape 1/2 — récupère un challenge anti-robot.
   * Route réelle : GET admin-service/public/rendezvous/captcha
   *
   * @returns {Promise<{captchaToken: string, captchaImage: string, captchaMimeType: string, expiresIn: number, instructions: string}>}
   */
  async getCaptcha() {
    const response = await apiClient.get(`/${API_SERVICES.admin}/public/rendezvous/captcha`);
    return normalizeCaptcha(extractData(response) || {});
  },

  /**
   * Récupère la disponibilité et les horaires d'une agence / gestionnaire pour une date donnée.
   * Route réelle : GET admin-service/public/rendezvous/disponibilites
   *
   * @param {Object} options
   * @param {string|number} options.lgAgeid
   * @param {string|number} options.lgPresid
   * @param {string} options.date - Date ISO (YYYY-MM-DD)
   * @param {string} [options.managerToken] - Jeton du gestionnaire (header X-Manager-Token)
   * @returns {Promise<{date: string, isFerie: boolean, isGestionnaireAbsent: boolean, isClosed: boolean, ferieLibelle: string, heureOuverture: string, heureFermeture: string}>}
   */
  async getAvailabilities({ lgAgeid, lgPresid, date, managerToken = '' } = {}) {
    const response = await apiClient.get(
      `/${API_SERVICES.admin}/public/rendezvous/disponibilites`,
      {
        params: { lg_ageid: String(lgAgeid), lg_presid: String(lgPresid), date },
        headers: managerToken ? { 'X-Manager-Token': managerToken } : undefined,
      }
    );
    return normalizeAvailabilities(extractData(response) || {}, date);
  },
};

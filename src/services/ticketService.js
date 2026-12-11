import { apiClient } from './api';
import { API_SERVICES } from './serveur';
import { extractData } from './apiHelpers';

/**
 * Service Métier : Gestion des Tickets / Rendez-vous en ligne S2Q
 */
export const ticketService = {
  /**
   * Crée une demande de rendez-vous (ticket) en ligne.
   * Route réelle : POST admin-service/public/rendezvous
   *
   * @param {Object} [payload]
   * @param {any} [payload.agency] - Objet Agence (id, name…)
   * @param {any} [payload.service] - Objet Service du catalogue
   * @param {any} [payload.prestation] - Objet Prestation sélectionnée
   * @param {any} [payload.gestionnaire] - Objet Gestionnaire (usrid, name, isAuto)
   * @param {any} [payload.timeslot] - { day, date, time }
   * @param {boolean} [payload.isClient] - Client existant ou non
   * @param {string} [payload.accountNumber] - Numéro de compte client
   * @param {string} [payload.fullName] - Nom complet du client
   * @param {string} [payload.lastName] - Nom de famille
   * @param {string} [payload.firstName] - Prénoms
   * @param {string} [payload.phoneNumber] - Téléphone du client
   * @param {string} [payload.email] - Email du client
   * @returns {Promise<any>} Fiche ticket créée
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

    const resolvedFullName = fullName || [lastName, firstName].filter(Boolean).join(' ') || 'Client';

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

    return {
      id: data.lg_ticid || null,
      rdvId: data.lg_rdvid || null,
      code: data.str_ticnumero || '',
      agency: data.str_agedescription || agency?.ageDescription || '',
      serviceName: data.str_sername || service?.serName || '',
      prestationName: data.str_presname || prestation?.presName || '',
      gestionnaire: gestionnaire?.isAuto
        ? 'Premier disponible (Attribution auto)'
        : gestionnaire?.utiFirstLastname || '',
      isClient: Boolean(isClient),
      accountNumber: isClient ? accountNumber : '',
      appointmentTime: data.dt_rdv && data.hr_debut
        ? `${data.dt_rdv} à ${String(data.hr_debut).slice(0, 5)}`
        : timeslot?.date && timeslot?.time
        ? `${timeslot.day || timeslot.date} à ${timeslot.time}`
        : 'Créneau à confirmer',
      fullName: resolvedFullName,
      phoneNumber: phoneNumber || '',
      email: email || '',
      date: data.dt_rdv || timeslot?.date || '',
      time: data.hr_debut ? String(data.hr_debut).slice(0, 5) : timeslot?.time || '',
      endTime: data.hr_fin ? String(data.hr_fin).slice(0, 5) : '',
      status: data.str_rdvstatut || 'pending',
      createdAt: data.dt_created || null,
      qrCodeDataUrl: data.qr_code_data_url || '',
      qrCodeContent: data.qr_code_content || '',
    };
  },

  /**
   * CAPTCHA étape 1/2 — récupère un challenge anti-robot.
   * Route réelle : GET admin-service/public/rendezvous/captcha
   *
   * @returns {Promise<{token: string, image: string, mimeType: string, expiresIn: number, instructions: string}>}
   */
  async getCaptcha() {
    const response = await apiClient.get(`/${API_SERVICES.admin}/public/rendezvous/captcha`);
    const data = extractData(response) || {};
    return {
      token: data.captcha_token || '',
      image: data.captcha_image || '',
      mimeType: data.captcha_mime_type || 'image/svg+xml',
      expiresIn: Number(data.expires_in) || 300,
      instructions: data.instructions || 'Recopiez les caractères affichés dans l\'image.',
    };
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
   * @returns {Promise<{ date: string, isFerie: boolean, isGestionnaireAbsent: boolean, isClosed: boolean, ferieLibelle: string, openingTime: string, closingTime: string }>}
   */
  async getAvailabilities({ lgAgeid, lgPresid, date, managerToken = '' } = {}) {
    const response = await apiClient.get(
      `/${API_SERVICES.admin}/public/rendezvous/disponibilites`,
      {
        params: { lg_ageid: String(lgAgeid), lg_presid: String(lgPresid), date },
        headers: managerToken ? { 'X-Manager-Token': managerToken } : undefined,
      }
    );
    const data = extractData(response) || {};
    const openingTime = data.hr_ouverture || '';
    const closingTime = data.hr_fermeture || '';
    return {
      date: data.dt_date || date,
      isFerie: Boolean(data.bln_ferie),
      isGestionnaireAbsent: Boolean(data.bln_gestionnaire_absent),
      ferieLibelle: data.jour_ferie?.str_jflibelle || '',
      openingTime,
      closingTime,
      // Heures absentes = agence fermée / horaires non configurés ce jour-là.
      isClosed: !openingTime || !closingTime,
    };
  },
};

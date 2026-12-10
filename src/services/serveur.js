import { SITE_CONFIG } from '../config/siteConfig';

/**
 * Configuration des Endpoints Serveur / GFA
 * Adapté pour le développement Synapse et le déploiement client.
 */
const SERVEUR = {
  ORIGINE: window.location.origin,
  HOSTNAME: window.location.hostname,
  PROTOCOL: window.location.protocol + '//',
  SYNAPSE: 'SYNAPSEPCDEV07',
  REVERSE_PROXY: 'https://gfadiffuseur-backend.apps.bni',
  PORT_GFA: '9081',
  RACINE_API: 's2q',
};

const MODE_PROD = import.meta.env.MODE;

const CONFIGURATION_BASEURL =
  MODE_PROD === 'development'
    ? `${SERVEUR.PROTOCOL}${SERVEUR.SYNAPSE}:${SERVEUR.PORT_GFA}/${SERVEUR.RACINE_API}/`
    : SERVEUR.ORIGINE.includes('apps.bni')
    ? `${SERVEUR.REVERSE_PROXY}/${SERVEUR.RACINE_API}/`
    : `${SERVEUR.PROTOCOL}${SERVEUR.SYNAPSE}:${SERVEUR.PORT_GFA}/${SERVEUR.RACINE_API}/`;

// Identifiants société (client) — configurés dans src/config/siteConfig.js
const SOC_ID = SITE_CONFIG.societe.id;
const SOC_CODE = SITE_CONFIG.societe.code;

// Préfixes des micro-services backend
const API_SERVICES = {
  configuration: 'configuration-service',
  parametre: 'parametre-service',
  admin: 'admin-service',
};

export { CONFIGURATION_BASEURL, SOC_ID, SOC_CODE, API_SERVICES };

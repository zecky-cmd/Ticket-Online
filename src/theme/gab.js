// ============================================================================
// CONFIGURATION CENTRALISÉE DES GAB — S2Q (Synapse Queue System)
// Conforme aux états retournés par str_gabetat :
// - en_service   : GAB opérationnel
// - maintenance  : GAB en maintenance planifiée
// - hors_service : GAB hors service
// - panne        : GAB en panne
// - ferme        : GAB fermé
// ============================================================================

export const GAB_STATE = {
  en_service: {
    key: 'en_service',
    label: 'En service',
    color: '#16a34a',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  maintenance: {
    key: 'maintenance',
    label: 'Maintenance',
    color: '#ea580c',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
  hors_service: {
    key: 'hors_service',
    label: 'Hors service',
    color: '#dc2626',
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  panne: {
    key: 'panne',
    label: 'Panne',
    color: '#dc2626',
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  ferme: {
    key: 'ferme',
    label: 'Fermé',
    color: '#64748b',
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-300',
  },
  indisponible: {
    key: 'indisponible',
    label: 'État inconnu',
    color: '#94a3b8',
    bg: 'bg-slate-100',
    text: 'text-slate-500',
    border: 'border-slate-200',
  },
};

/** Libellés des types de GAB (str_gabtype) */
export const GAB_TYPES = {
  retrait: 'Retrait',
  depot: 'Dépôt',
  multifonction: 'Multifonction',
  change: 'Change',
  paiement: 'Paiement',
};

/** Libellés des emplacements (str_gabemplacement) */
export const GAB_EMPLACEMENTS = {
  agence: 'En agence',
  centre_commercial: 'Centre commercial',
  aeroport: 'Aéroport',
  route: 'Bord de route',
  marche: 'Marché',
  autre: 'Autre',
};

/**
 * Retourne la configuration d'état d'un GAB (retombe sur « État inconnu »).
 * @param {string} [key]
 */
export const getGabState = (key) => {
  if (!key) return GAB_STATE.indisponible;
  const normalized = String(key).trim().toLowerCase();
  return GAB_STATE[normalized] || GAB_STATE.indisponible;
};

/**
 * Retourne le libellé d'un type de GAB (retombe sur la valeur brute).
 * @param {string} [key]
 */
export const getGabTypeLabel = (key) => {
  if (!key) return '';
  return GAB_TYPES[String(key).trim().toLowerCase()] || String(key);
};

/**
 * Retourne le libellé d'un emplacement de GAB (retombe sur la valeur brute).
 * @param {string} [key]
 */
export const getGabEmplacementLabel = (key) => {
  if (!key) return '';
  return GAB_EMPLACEMENTS[String(key).trim().toLowerCase()] || String(key);
};

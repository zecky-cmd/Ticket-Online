// ============================================================================
// CONFIGURATION CENTRALE DU SITE — IDENTITÉ, CONTACT & PIED DE PAGE
//
// SEUL fichier à modifier pour adapter le template à un nouveau client
// (identifiant société, logo, nom, sous-titre, numéro d'assistance, slogan).
// La palette de couleurs se configure dans src/theme/themes.js et dans
// src/assets/css/index.css.
// ============================================================================

export const SITE_CONFIG = {
  societe: {
    // Identifiant société (lg_socid) — requis par la plupart des endpoints publics
    id: '13711124025984277964',
    // Code société (lg_soccode) — optionnel selon les besoins backend
    code: 'CI092',
  },
  brand: {
    entreprise: 'SYNAPSE',
    logo: '/img/synapse.png',
    logoAlt: 'Synapse',
  },
  contact: {
    // label: "Besoin d'aide ?",
    phone: '+225 27 20 00 00',
  },
  footer: {
    suffix: '· S2Q',
    tagline: 'Un accueil plus fluide, à votre rythme.',
  },
};

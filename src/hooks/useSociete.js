import { useSelector } from 'react-redux';
import { SITE_CONFIG } from '../config/siteConfig';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/**
 * Résout l'identité complète de la société avec la cascade :
 * valeur explicite (prop) → données Redux → configuration locale (SITE_CONFIG).
 *
 * Centralise les informations de marque utilisées par les composants :
 * nom, initiale, logo, contacts, adresse, slogan, couleur, lien application.
 *
 * @param {Object} [overrides] - Valeurs explicites prioritaires (props)
 * @param {string} [overrides.name]
 * @param {string} [overrides.description]
 * @param {string} [overrides.code]
 * @param {string} [overrides.logo]
 * @param {string} [overrides.logoAlt]
 * @param {string} [overrides.phone]
 * @param {string} [overrides.email]
 * @param {string} [overrides.address]
 * @param {string} [overrides.slogan]
 * @param {string} [overrides.color]
 * @param {string} [overrides.appLink]
 * @param {string} [overrides.contactLabel]
 */
export default function useSociete(overrides = {}) {
  const societe = useSelector((state) => state.societe?.data);
  const name = overrides.name || societe?.name || SITE_CONFIG.brand.entreprise || 'BNI';

  return {
    data: societe,
    name,
    brandLetter: name.charAt(0).toUpperCase(),
    description: overrides.description || societe?.description || '',
    code: overrides.code || societe?.code || '',
    logo: overrides.logo || societe?.logoBase64 || SITE_CONFIG.brand.logo,
    logoAlt: overrides.logoAlt || name || SITE_CONFIG.brand.logoAlt,
    phone: overrides.phone || societe?.phone || SITE_CONFIG.contact.phone,
    email: overrides.email || societe?.email || '',
    address: overrides.address || societe?.address || '',
    slogan: overrides.slogan || societe?.slogan || SITE_CONFIG.footer.tagline,
    color: overrides.color || societe?.color || DEFAULT_PRIMARY_COLOR,
    appLink: overrides.appLink || societe?.appLink || '',
    contactLabel: overrides.contactLabel || SITE_CONFIG.contact.label,
    footerSuffix: SITE_CONFIG.footer.suffix,
  };
}

import { useSelector } from 'react-redux';
import { SITE_CONFIG } from '../config/siteConfig';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/**
 * Résout l'identité complète de la société avec la cascade :
 * valeur explicite (prop) → modèle Redux normalisé (soc*) → SITE_CONFIG.
 *
 * Les champs API sont exposés avec leur nom normalisé (`socName`, `socColor`…).
 * Les valeurs dérivées d'affichage (`brandLetter`, `logo`, `logoAlt`,
 * `contactLabel`, `footerSuffix`) restent sans préfixe métier.
 *
 * @param {Object} [overrides] - Valeurs explicites prioritaires (props)
 * @param {string} [overrides.socName]
 * @param {string} [overrides.socDescription]
 * @param {string} [overrides.socCode]
 * @param {string} [overrides.socLogo]
 * @param {string} [overrides.logoUrl]
 * @param {string} [overrides.logoBase64]
 * @param {string} [overrides.logo] - Logo affichable (dérivé)
 * @param {string} [overrides.logoAlt]
 * @param {string} [overrides.socPhone]
 * @param {string} [overrides.socMail]
 * @param {string} [overrides.socAddress]
 * @param {string} [overrides.socSlogan]
 * @param {string} [overrides.socColor]
 * @param {string} [overrides.socLienApp]
 * @param {string} [overrides.contactLabel]
 */
export default function useSociete(overrides = {}) {
  const societe = useSelector((state) => state.societe?.data);
  const socName = overrides.socName || societe?.socName || SITE_CONFIG.brand.entreprise || 'BNI';

  return {
    data: societe,
    socName,
    brandLetter: socName.charAt(0).toUpperCase(),
    socDescription: overrides.socDescription || societe?.socDescription || '',
    socCode: overrides.socCode || societe?.socCode || '',
    socLogo: overrides.socLogo || societe?.socLogo || '',
    logoUrl: overrides.logoUrl || societe?.logoUrl || '',
    logoBase64: overrides.logoBase64 || societe?.logoBase64 || '',
    // Logo affichable : base64 API, sinon URL API, sinon logo du template
    logo: overrides.logo || societe?.logoBase64 || societe?.logoUrl || SITE_CONFIG.brand.logo,
    logoAlt: overrides.logoAlt || socName || SITE_CONFIG.brand.logoAlt,
    socPhone: overrides.socPhone || societe?.socPhone || SITE_CONFIG.contact.phone,
    socMail: overrides.socMail || societe?.socMail || '',
    socAddress: overrides.socAddress || societe?.socAddress || '',
    socSlogan: overrides.socSlogan || societe?.socSlogan || SITE_CONFIG.footer.tagline,
    socColor: overrides.socColor || societe?.socColor || DEFAULT_PRIMARY_COLOR,
    socLienApp: overrides.socLienApp || societe?.socLienApp || '',
    socPaysId: societe?.socPaysId ?? null,
    socLogoSec: societe?.socLogoSec ?? null,
    socSong: societe?.socSong ?? null,
    socModeAuth: societe?.socModeAuth ?? null,
    socNbreReservDay: societe?.socNbreReservDay ?? null,
    contactLabel: overrides.contactLabel || SITE_CONFIG.contact.label,
    footerSuffix: SITE_CONFIG.footer.suffix,
  };
}

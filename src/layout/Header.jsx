import { isValidElement, useState } from 'react';
import { useDispatch } from 'react-redux';
import { ArrowRight, Phone } from 'lucide-react';
import Link from '../components/Link';
import useSociete from '../hooks/useSociete';
import { openModal } from '../features/modalSlice';
import { DEFAULT_THEME } from '../theme/themes';

// ── Configuration déclarative du menu central (module-level : créée une seule fois) ──
// Pour ajouter une entrée, ajouter un objet ici — aucun JSX à dupliquer.
//   type 'modal' : ouvre une modale existante via modalSlice
const NAV_ITEMS = [
  { id: 'agences', label: 'Agences', type: 'modal', value: 'map' },
  { id: 'tickets', label: 'Tickets', type: 'modal', value: 'ticket' },
  { id: 'avis', label: 'Avis', type: 'modal', value: 'satisfaction' },
];

// Style unique des boutons du menu central
const NAV_BUTTON_CLASS =
  'px-4 py-2 rounded-full text-white/95 hover:text-white hover:bg-white/15 text-sm font-bold tracking-tight transition-all cursor-pointer';

/**
 * Identité de marque de l'en-tête (logo + nom).
 * Affiche le logo de l'entreprise (base64 de l'API ou image par défaut).
 * Les valeurs proviennent de Redux (societeSlice) ou de src/config/siteConfig.js.
 */
function HeaderBrand() {
  const { logo, name: entreprise, logoAlt } = useSociete();
  const [imgError, setImgError] = useState(false);

  const renderLogoVisual = () => {
    if (typeof logo === 'string' && !imgError) {
      return (
        <img
          src={logo}
          alt={logoAlt || entreprise || 'Logo'}
          onError={() => setImgError(true)}
          className="h-9 sm:h-10 md:h-11 w-auto max-w-[140px] sm:max-w-[170px] object-contain transition-transform duration-200 group-hover:scale-102 shrink-0 drop-shadow-xs"
        />
      );
    }

    if (isValidElement(logo)) {
      return logo;
    }

    return null;
  };

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="group flex items-center gap-3 sm:gap-3.5 bg-transparent border-0 p-0 text-left cursor-pointer select-none focus:outline-hidden"
    >
      {renderLogoVisual()}

      {entreprise && (
        <div className="flex items-center gap-2 leading-none">
          <span className="text-xl sm:text-2xl md:text-[26px] font-black tracking-tight text-white block">
            {entreprise}
          </span>
        </div>
      )}
    </button>
  );
}

/**
 * Pilule d'assistance téléphonique.
 * Desktop : libellé + numéro + flèche ; mobile : numéro compact.
 * Cliquable direct via le protocole tel:.
 */
function HeaderContact() {
  const { phone, contactLabel } = useSociete();

  if (!phone) return null;

  return (
    <Link
      to={`tel:${phone.replace(/\s+/g, '')}`}
      className="group flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-full bg-white/10 hover:bg-white/20 active:scale-[0.98] border border-white/25 text-white transition-all shadow-2xs select-none"
    >
      {/* Icône téléphone dans petit cercle */}
      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
        <Phone className="w-3 h-3 text-white" />
      </div>

      {/* Textes Desktop */}
      <div className="hidden sm:flex flex-col text-left leading-none">
        <span className="text-[10px] text-white/85 font-medium">{contactLabel}</span>
        <span className="text-xs sm:text-sm font-black tracking-tight text-white mt-0.5">
          {phone}
        </span>
      </div>

      {/* Texte Mobile compact */}
      <span className="sm:hidden text-xs font-bold text-white tracking-tight">
        {phone}
      </span>

      {/* Flèche droite */}
      <ArrowRight className="w-3.5 h-3.5 text-white/85 transition-transform duration-200 group-hover:translate-x-0.5 flex-shrink-0" />
    </Link>
  );
}

/**
 * Composant Header — Template Synapse S2Q
 *
 * - Gauche : Identité de Marque (Logo entreprise + Synapse)
 * - Centre (Desktop) : Menu de navigation (Agences, Mes tickets, Avis, FAQ)
 * - Droite : Bouton téléphone d'assistance
 */
export default function Header({ theme }) {
  const dispatch = useDispatch();
  const primaryColor = theme?.colors?.primary || DEFAULT_THEME.colors.primary;

  /** Résout l'action d'une entrée du menu central */
  const handleNav = (item) => {
    if (item.type === 'modal') dispatch(openModal(item.value));
  };

  return (
    <header
      className="sticky top-0 z-40 text-white shadow-xs transition-colors duration-300"
      style={{ backgroundColor: primaryColor }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 sm:h-16 flex items-center justify-between gap-4">
        {/* ── Identité de Marque Gauche ── */}
        <HeaderBrand />

        {/* ── Menu Central (Desktop uniquement) ── */}
        <nav
          data-tour="main-nav"
          className="hidden md:flex items-center gap-2 lg:gap-3"
          aria-label="Navigation principale"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item)}
              className={NAV_BUTTON_CLASS}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* ── Pilule d'assistance Droite ── */}
        <HeaderContact />
      </div>
    </header>
  );
}

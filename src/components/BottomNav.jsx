import { Home, MapPin } from 'lucide-react';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/**
 * Barre de navigation inférieure fixe pour mobile (`md:hidden`).
 *
 * Affiche 4 onglets principaux en bas de l'écran :
 * - `home` (Accueil) : active l'onglet et remonte en haut de la page.
 * - `agences` (Agences) : active l'onglet et ouvre la carte des agences (`onOpenMap`).
 * - `avis` (Avis) : active l'onglet et ouvre l'enquête de satisfaction (`onOpenSatisfaction`).
 * - `tickets` (Tickets) : active l'onglet et ouvre la prise de ticket (`onOpenTicket`).
 *
 * Utilise soit une icône Lucide teintée dynamiquement selon `primaryColor`,
 * soit une image PNG dédiée (`satisfaction.png`, `ticket.png`).
 *
 * @param {Object} props
 * @param {'home'|'agences'|'avis'|'tickets'} [props.activeTab='home'] - Identifiant de l'onglet actif
 * @param {(tabId: string) => void} [props.onTabChange] - Callback appelé lors du changement d'onglet
 * @param {() => void} [props.onOpenMap] - Ouvre la modale carte des agences
 * @param {() => void} [props.onOpenSatisfaction] - Ouvre la modale d'enquête de satisfaction
 * @param {() => void} [props.onOpenTicket] - Ouvre la modale de prise de ticket
 * @param {string} [props.primaryColor] - Couleur primaire appliquée à l'onglet actif
 */
export default function BottomNav({
  activeTab = 'home',
  onTabChange,
  onOpenMap,
  onOpenSatisfaction,
  onOpenTicket,
  primaryColor = DEFAULT_PRIMARY_COLOR
}) {
  const tabs = [
    {
      id: 'home',
      label: 'Accueil',
      icon: Home,
      onClick: () => {
        if (onTabChange) onTabChange('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'agences',
      label: 'Agences',
      icon: MapPin,
      onClick: () => {
        if (onTabChange) onTabChange('agences');
        if (onOpenMap) onOpenMap();
      },
    },
    {
      id: 'avis',
      label: 'Avis',
      image: '/satisfaction.png',
      onClick: () => {
        if (onTabChange) onTabChange('avis');
        if (onOpenSatisfaction) onOpenSatisfaction();
      },
    },
    {
      id: 'tickets',
      label: 'Tickets',
      image: '/ticket.png',
      onClick: () => {
        if (onTabChange) onTabChange('tickets');
        if (onOpenTicket) onOpenTicket();
      },
    },
  ];

  return (
    <nav
      data-tour="mobile-nav"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-1.5 px-2 flex justify-around items-center safe-area-pb shadow-lg"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={tab.onClick}
            className="flex-1 flex flex-col items-center justify-center py-1 px-1 transition-colors cursor-pointer"
          >
            {tab.image ? (
              <img
                src={tab.image}
                alt={tab.label}
                className="w-6 h-6 object-contain transition-transform active:scale-90"
              />
            ) : (
              <Icon
                className="w-5 h-5 transition-transform active:scale-90"
                style={{
                  color: isActive ? primaryColor : '#94A3B8',
                }}
              />
            )}
            <span
              className="text-[10px] font-bold mt-1 tracking-tight"
              style={{
                color: isActive ? primaryColor : '#64748B',
              }}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}


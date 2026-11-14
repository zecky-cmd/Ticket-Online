/**
 * Barre d'Accès Rapides Flottante — Conforme au découpage de la maquette
 *
 * Flotte à cheval entre la bannière Hero et la section Fluidité grâce à une marge négative.
 * Coins très arrondis, ombre portée douce et séparateurs verticaux élégants.
 * Les icônes sont des images personnalisées placées dans public/.
 */
export default function HomeQuickAccess({
  onOpenTicket,
  onOpenMap,
  onOpenSatisfaction,
}) {
  const items = [
    {
      id: 'ticket',
      image: '/ticket.png',
      title: 'Prise de ticket rapide',
      desc: 'En quelques clics',
      onClick: onOpenTicket,
    },
    {
      id: 'map',
      image: '/map.png',
      title: 'Trouvez une agence',
      desc: 'Carte et infos en temps réel',
      onClick: onOpenMap,
    },
    // {
    //   id: 'follow',
    //   image: '/follow.png',
    //   title: 'Suivez votre ticket',
    //   desc: 'En temps réel',
    //   onClick: onFollowTicket || onOpenTicket,
    // },
    {
      id: 'satisfaction',
      image: '/satisfaction.png',
      title: 'Donnez votre avis',
      desc: 'Améliorez notre service',
      onClick: onOpenSatisfaction,
    },
  ];

  return (
    <div className="relative z-20 -mt-9 sm:-mt-12 md:-mt-14 px-3 sm:px-6 w-full max-w-6xl mx-auto">
      <div className="bg-white/98 backdrop-blur-md rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-900/8 border border-slate-200/90 p-3 sm:p-4 md:p-5 transition-all">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-0 lg:divide-x divide-slate-100">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="flex items-center gap-3 sm:gap-3.5 p-2.5 sm:p-3 lg:px-5 rounded-2xl hover:bg-slate-50 transition-all text-left cursor-pointer group"
            >
              {/* Image icône — les images ont déjà leur propre fond circulaire */}
              <div className="shrink-0 transition-transform duration-200 group-hover:scale-110">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-sm"
                  draggable={false}
                />
              </div>

              {/* Textes */}
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-800 transition-colors truncate">
                  {item.title}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
                  {item.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

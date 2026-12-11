import { useState, useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { X, MapPin, Map, List, Search, Navigation, ChevronLeft, ChevronRight } from 'lucide-react';
import L from 'leaflet';
import { openModal } from '../../features/modalSlice';
import { setSelectedAgency as setReduxAgency } from '../../features/agencySlice';
import AgencyFilterBar from './components/AgencyFilterBar';
import AgencyCard from './components/AgencyCard';
import AgencyFloatingCard from './components/AgencyFloatingCard';
import AgencyMapView from './components/AgencyMapView';
import Modal from '../../components/Modal';
import { attachAndSortByDistance } from './utils/geoUtils';
import { agencyService } from '../../services/agencyService';

/**
 * Applique le filtre de type (Tous / Agences / GAB), puis la recherche textuelle.
 */
function applyFilters(points, activeType, term) {
  let base = points;

  // Filtre de type d'établissement
  if (activeType === 'agences') {
    base = base.filter((p) => p.kind !== 'gab');
  } else if (activeType === 'gabs') {
    base = base.filter((p) => p.kind === 'gab');
  }

  if (!term) return base;
  return base.filter((p) =>
    [p.ageDescription, p.ageVille, p.ageLocalisation, p.gabTerminalId, p.gabEmplacement].some(
      (v) => v && String(v).toLowerCase().includes(term)
    )
  );
}

/**
 * Screen / Modal Réseau des Agences
 * - Desktop : split-screen carte (70%) + volet « Résultats (X) » synchronisé avec la zone visible (30%).
 * - Mobile : onglets Carte / Liste.
 * - Recherche textuelle en direct (debounce) qui recentre la carte.
 */
export default function AgencyMapScreen({
  isOpen,
  isClosing = false,
  onClose,
  theme,
  agencies = [],
  onOpenSatisfaction,
}) {
  const dispatch = useDispatch();
  const [activeType, setActiveType] = useState('tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAgency, setSelectedAgency] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [activeTab, setActiveTab] = useState('map');
  const [isResultsCollapsed, setIsResultsCollapsed] = useState(false);
  const [gabs, setGabs] = useState([]);

  // Chargement des GAB (configuration-service/public/agences?type=gab).
  // En cas d'échec, la carte des agences continue de fonctionner sans GAB.
  useEffect(() => {
    let active = true;
    agencyService
      .getGabs()
      .then((data) => {
        if (active && Array.isArray(data)) setGabs(data);
      })
      .catch((err) => {
        console.error('Chargement des GAB échoué.', err);
      });
    return () => {
      active = false;
    };
  }, []);

  // Détection desktop (split-screen)
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const handler = (/** @type {MediaQueryListEvent} */ e) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Bounds visibles sur la carte (volet « Résultats » desktop)
  const [visibleBounds, setVisibleBounds] = useState(/** @type {[[number,number],[number,number]]|null} */ (null));

  // Position utilisateur détectée par le bouton GPS (lat, lng)
  const [userLocation, setUserLocation] = useState(/** @type {{lat:number, lng:number}|null} */ (null));

  // Déclencheur de réinitialisation de la vue nationale (fiche flottante)
  const [resetTrigger, setResetTrigger] = useState(0);

  const term = searchTerm.trim().toLowerCase();

  // Points d'accueil affichés : agences (temps réel) + GAB (référentiel)
  const allPoints = useMemo(() => [...agencies, ...gabs], [agencies, gabs]);
  const searchFiltered = applyFilters(allPoints, activeType, term);

  // Agences enrichies avec calcul de distance et triées par proximité si géolocalisé
  const agenciesWithDistance = attachAndSortByDistance(searchFiltered, userLocation);

  // Agences dans la zone visible (desktop).
  // Les agences sans coordonnées restent listées : fallback hors carte.
  const inBounds = visibleBounds
    ? agenciesWithDistance.filter((a) => {
        if (a.ageLatitude == null || a.ageLongitude == null) return true;
        const [[s, w], [n, e]] = visibleBounds;
        return a.ageLatitude >= s && a.ageLatitude <= n && a.ageLongitude >= w && a.ageLongitude <= e;
      })
    : agenciesWithDistance;

  // Fallback initial : si le calcul de bounds pendant l'animation d'ouverture n'a rien capturé
  // et que la recherche est vide, on affiche la liste complète
  const visibleAgencies = inBounds.length > 0 || term ? inBounds : agenciesWithDistance;

  // Cibles de recentrage après recherche (debounce 400ms)
  const [searchTargets, setSearchTargets] = useState(/** @type {any[]|null} */ (null));
  useEffect(() => {
    const t = setTimeout(() => {
      const list = applyFilters(allPoints, activeType, searchTerm.trim().toLowerCase());
      setSearchTargets(list.length ? list : null);
    }, 400);
    return () => clearTimeout(t);
  }, [searchTerm, activeType, allPoints]);

  const handleSelectAgency = (/** @type {any} */ agency) => {
    setSelectedAgency(agency);
    setShowDetail(true);
  };

  const handleSelectOnMap = (/** @type {any} */ agency) => {
    setSelectedAgency(agency);
    setShowDetail(true);
  };

  const handleBoundsChange = (/** @type {any} */ bounds) => {
    setVisibleBounds([
      [bounds.getSouth(), bounds.getWest()],
      [bounds.getNorth(), bounds.getEast()],
    ]);
  };

  /**
   * Action déclenchée quand l'utilisateur clique sur "Me localiser" :
   * 1. Stocke la position
   * 2. Zoome sur les 3 à 4 agences les plus proches autour de lui
   */
  const handleLocationFound = (/** @type {any} */ latlng, /** @type {any} */ map) => {
    const loc = { lat: latlng.lat, lng: latlng.lng };
    setUserLocation(loc);

    // Détecte les points d'accueil (agences et GAB) les plus proches disposant de coordonnées
    const sorted = attachAndSortByDistance(allPoints, loc).filter(
      (a) => a.ageLatitude != null && a.ageLongitude != null
    );
    const closest = sorted.slice(0, 4);

    if (closest.length > 0 && map) {
      const points = [[loc.lat, loc.lng], ...closest.map((a) => [a.ageLatitude, a.ageLongitude])];
      const bounds = L.latLngBounds(points);
      map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 15, duration: 1.2 });
    }
  };

  const handleTakeTicket = (/** @type {any} */ agency) => {
    // Les GAB n'ont pas de file d'attente : pas de prise de ticket
    if (!agency || agency.kind === 'gab') return;
    dispatch(setReduxAgency(agency));
    dispatch(openModal('ticket'));
  };

  const handleResetView = () => {
    setResetTrigger((n) => n + 1);
    setUserLocation(null);
    setShowDetail(false);
  };

  const renderMap = () => (
    <div className="w-full h-full min-h-0 flex-1 rounded-xl sm:rounded-2xl overflow-hidden shadow-xs border border-slate-200 relative">
      <AgencyMapView
        agencies={agenciesWithDistance}
        selectedAgency={selectedAgency}
        onSelectAgency={handleSelectOnMap}
        primaryColor={theme?.colors?.primary}
        searchTargets={searchTargets}
        onBoundsChange={handleBoundsChange}
        resetTrigger={resetTrigger}
        onLocationFound={handleLocationFound}
      />
      {showDetail && selectedAgency && (
        <AgencyFloatingCard
          agency={selectedAgency}
          theme={theme}
          onClose={() => setShowDetail(false)}
          onReset={handleResetView}
          onTakeTicket={(agency) => {
            setShowDetail(false);
            handleTakeTicket(agency);
          }}
          onSatisfaction={(agency) => {
            setShowDetail(false);
            onClose();
            if (onOpenSatisfaction) {
              onOpenSatisfaction(agency);
            }
          }}
        />
      )}
    </div>
  );

  return (
    <Modal isOpen={isOpen} isClosing={isClosing} onClose={onClose} size="xl">

      {/* ── Header Ultra-Compact sur Mobile ───────────────────────── */}
        <div className="px-4 md:px-5 pt-1.5 md:pt-3 pb-1 md:pb-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative flex h-2 w-2 md:h-2.5 md:w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 md:h-2.5 md:w-2.5 bg-primary-500" />
              </span>
              <h2 className="text-sm md:text-xl font-extrabold text-slate-900 truncate">
                Réseau des Agences
              </h2>
            </div>

            <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 text-[11px] md:text-xs font-semibold text-slate-700">
                <MapPin className="w-3 h-3 text-primary-500" />
                <span className="hidden sm:inline">Réseau</span> Abidjan
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 md:p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer text-slate-500"
                aria-label="Fermer"
              >
                <X className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>
          </div>

          <p className="hidden md:block text-xs md:text-sm text-slate-500 mt-1">
            Sélectionnez un repère pour consulter l'attente en agence ou les services d'un GAB.
          </p>
        </div>

        {/* ── Recherche + filtres type / affluence ───────────────────────────── */}
        <div
          data-tour="map-toolbar"
          className="px-3 sm:px-4 py-2 flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 border-b border-slate-100"
        >
          <div className="relative w-full sm:flex-1 sm:min-w-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une agence, une ville…"
              className="w-full pl-10 pr-9 min-h-[44px] bg-white border border-slate-200 focus:border-primary-500 rounded-full text-base sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-primary-500/20 shadow-2xs font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 cursor-pointer"
                aria-label="Effacer la recherche"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <AgencyFilterBar
            activeType={activeType}
            onTypeChange={setActiveType}
          />
        </div>

        {isDesktop ? (
          /* ── Split-screen desktop : carte + volet résultats rétractable ── */
          <div className="flex-1 min-h-0 flex overflow-hidden relative">
            <div className="flex-1 min-w-0 h-full p-2 sm:p-3 flex flex-col relative">
              {renderMap()}

              {/* Bouton onglet rétractable pour réafficher le volet résultats avec animation d'appel continue */}
              {isResultsCollapsed && (
                <button
                  type="button"
                  onClick={() => setIsResultsCollapsed(false)}
                  className="group absolute top-1/2 right-0 z-[1100] animate-drawer-nudge hover:[animation-play-state:paused] flex items-center gap-2 pl-3.5 pr-2.5 py-3 rounded-l-2xl bg-white hover:bg-slate-50 text-slate-800 border-y border-l border-slate-200/90 shadow-2xl hover:shadow-emerald-950/15 transition-colors cursor-pointer select-none"
                  title="Afficher la liste des résultats"
                  aria-label="Afficher la liste des résultats"
                >
                  <ChevronLeft className="w-4 h-4 text-emerald-600 transition-transform duration-200 group-hover:-translate-x-1" />
                  <span className="text-xs font-bold tracking-tight text-slate-700 group-hover:text-slate-900">
                    Résultats
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {visibleAgencies.length}
                  </span>
                </button>
              )}
            </div>

            {!isResultsCollapsed && (
              <div className="w-[320px] lg:w-[360px] xl:w-[390px] shrink-0 border-l border-slate-200 flex flex-col min-h-0 bg-white transition-all duration-200">
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 shrink-0 gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-bold text-slate-700">Résultats ({visibleAgencies.length})</p>
                    {userLocation && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold border border-emerald-200">
                        <Navigation className="w-2.5 h-2.5" />
                        <span>Proximité</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {userLocation && (
                      <button
                        type="button"
                        onClick={() => setUserLocation(null)}
                        className="text-[11px] text-slate-400 hover:text-slate-600 underline cursor-pointer"
                        title="Désactiver le tri par proximité"
                      >
                        Réinitialiser
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsResultsCollapsed(true)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Masquer la liste des résultats"
                      aria-label="Masquer la liste des résultats"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-2">
                  {visibleAgencies.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-sm">
                      {activeType === 'gabs' ? 'Aucun GAB dans cette zone.' : 'Aucune agence dans cette zone.'}
                    </div>
                  ) : (
                    visibleAgencies.map((agency) => (
                      <AgencyCard
                        key={agency.ageId}
                        agency={agency}
                        isSelected={selectedAgency?.ageId === agency.ageId}
                        onClick={() => handleSelectAgency(agency)}
                      />
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ── Mobile : onglets Carte / Liste ─────────────────────────── */
          <>
            <div className="flex border-b border-slate-200 bg-slate-100/90 p-1 gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('map')}
                className={`flex-1 min-h-[34px] flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'map'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                Carte
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className={`flex-1 min-h-[34px] flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'list'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Liste
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  activeTab === 'list' ? 'bg-primary-500 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  {visibleAgencies.length}
                </span>
              </button>
            </div>

            {activeTab === 'map' && (
              <div className="flex-1 flex flex-col min-h-0 p-2 overflow-hidden">
                {renderMap()}
              </div>
            )}

            {activeTab === 'list' && (
              <div className="flex-1 overflow-y-auto overscroll-contain">
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 bg-white sticky top-0 z-[1]">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-slate-700">
                      {activeType === 'gabs' ? 'GAB' : activeType === 'agences' ? 'Agences' : "Points d'accueil"}
                    </p>
                    {userLocation && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        <span>À proximité</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {visibleAgencies.length} {activeType === 'gabs' ? 'GAB' : `point${visibleAgencies.length > 1 ? 's' : ''} d'accueil`}
                  </p>
                </div>

                <div className="px-3 py-2.5 grid grid-cols-1 gap-2 pb-6">
                  {visibleAgencies.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-sm">
                      {activeType === 'gabs' ? 'Aucun GAB pour cette recherche.' : 'Aucune agence pour cette recherche.'}
                    </div>
                  ) : (
                    visibleAgencies.map((agency) => (
                      <AgencyCard
                        key={agency.ageId}
                        agency={agency}
                        isSelected={selectedAgency?.ageId === agency.ageId}
                        onClick={() => handleSelectAgency(agency)}
                      />
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}

    </Modal>
  );
}

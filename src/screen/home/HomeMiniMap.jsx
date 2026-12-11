import { useEffect, useState, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Map as MapIcon, Clock, Users, Navigation, Search, X } from 'lucide-react';
import { getAgenceSummary, isAgenceClosed, filterAgencesByQuery } from '../../hooks/useAgence';
import { DEFAULT_PRIMARY_COLOR } from '../../theme/themes';

/**
 * Crée un marker circulaire moderne pour la mini-carte
 */
function createMiniPin(color = DEFAULT_PRIMARY_COLOR, isSelected = false) {
  const size = isSelected ? 30 : 22;
  return L.divIcon({
    className: '',
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; cursor: pointer;">
        ${isSelected ? `<span style="position: absolute; width: 40px; height: 40px; border-radius: 9999px; background: ${color}40; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>` : ''}
        <div style="width: ${size}px; height: ${size}px; border-radius: 9999px; background: ${color}; border: 3px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.25); display: flex; align-items: center; justify-content: center;">
          <div style="width: 6px; height: 6px; border-radius: 9999px; background: white;"></div>
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function MiniMapRecenter({ lat, lng, recenterTrigger }) {
  const map = useMap();
  useEffect(() => {
    if (lat != null && lng != null) {
      map.setView([lat, lng], 13, { animate: true });
    }
  }, [lat, lng, recenterTrigger, map]);
  return null;
}

function MiniMapResize() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

const stopMapEvent = (e) => e.stopPropagation();

export default function HomeMiniMap({
  agencies = [],
  selectedAgency,
  onSelectAgency,
  onOpenMap,
  onOpenTicket,
  onOpenSatisfaction,
  primaryColor = DEFAULT_PRIMARY_COLOR
}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [recenterTrigger, setRecenterTrigger] = useState(0);

  const searchContainerRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const inputRef = useRef(/** @type {HTMLInputElement | null} */ (null));

  const filteredAgencies = useMemo(
    () => filterAgencesByQuery(agencies, searchQuery).slice(0, 6),
    [agencies, searchQuery]
  );

  const closeSearch = () => {
    setIsDropdownOpen(false);
    setIsSearchOpen(false);
  };

  // Fermeture et repli de la recherche au clic à l'extérieur
  useEffect(() => {
    if (!isSearchOpen) return;
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        closeSearch();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSearchOpen]);

  // Focus automatique sur le champ dès l'ouverture
  useEffect(() => {
    if (isSearchOpen) {
      inputRef.current?.focus();
    }
  }, [isSearchOpen]);

  const handleOpenSearch = () => {
    setIsSearchOpen(true);
    setHighlightedIndex(0);
    setIsDropdownOpen(true);
  };

  const handlePickAgency = (agency) => {
    if (!agency) return;
    onSelectAgency?.(agency);
    setSearchQuery('');
    closeSearch();
    setRecenterTrigger((n) => n + 1);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeSearch();
      return;
    }
    if (!isDropdownOpen || filteredAgencies.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % filteredAgencies.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + filteredAgencies.length) % filteredAgencies.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handlePickAgency(filteredAgencies[highlightedIndex] || filteredAgencies[0]);
    }
  };

  const defaultCenter = [5.3484, -4.0150]; // Abidjan Cocody
  const hasAgencyCoords = selectedAgency?.ageLatitude != null && selectedAgency?.ageLongitude != null;
  const centerLat = hasAgencyCoords ? selectedAgency.ageLatitude : defaultCenter[0];
  const centerLng = hasAgencyCoords ? selectedAgency.ageLongitude : defaultCenter[1];
  const mapCenter = [centerLat, centerLng];
  const {
    waitTimeLabel,
    waitingClientsLabel,
    isOpen,
    closingTime,
    directionsUrl,
  } = getAgenceSummary(selectedAgency);

  return (
    <div
      data-tour="mini-map"
      className="w-full h-full min-h-[300px] sm:min-h-[340px] relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm bg-slate-100 isolate z-0"
    >
      {/* ── Barre Supérieure Flottante : Recherche (sm+) + Bouton "Voir la carte" ── */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-[1000] flex items-start justify-end sm:justify-between gap-2.5 pointer-events-none">
        {/* Recherche repliée en icône par défaut, dépliable au clic (masquée < 640px) */}
        <div
          ref={searchContainerRef}
          onMouseDown={stopMapEvent}
          onDoubleClick={stopMapEvent}
          onWheel={stopMapEvent}
          onTouchStart={stopMapEvent}
          className={`hidden sm:block relative pointer-events-auto ${isSearchOpen ? 'flex-1 max-w-[260px]' : ''}`}
        >
          {!isSearchOpen ? (
            <button
              type="button"
              onClick={handleOpenSearch}
              title="Rechercher une agence"
              aria-label="Rechercher une agence"
              className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-xs text-slate-600 hover:text-emerald-700 hover:bg-white shadow-md border border-slate-200/80 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2 bg-white/95 backdrop-blur-xs rounded-full shadow-md border border-slate-200/80 focus-within:border-emerald-500/70 focus-within:ring-2 focus-within:ring-emerald-500/15 transition-all animate-in fade-in slide-in-from-left-2 duration-150">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setHighlightedIndex(0);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => {
                  setHighlightedIndex(0);
                  setIsDropdownOpen(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Rechercher une agence…"
                aria-label="Rechercher une agence sur la mini-carte"
                className="w-full bg-transparent text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-hidden min-w-0"
              />
              <button
                type="button"
                onClick={() => {
                  if (searchQuery) {
                    setSearchQuery('');
                    setHighlightedIndex(0);
                    setIsDropdownOpen(true);
                    inputRef.current?.focus();
                  } else {
                    closeSearch();
                  }
                }}
                aria-label={searchQuery ? 'Effacer la recherche' : 'Fermer la recherche'}
                className="p-0.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isSearchOpen && isDropdownOpen && (
            <div className="mt-1.5 bg-white/98 backdrop-blur-md rounded-xl shadow-xl border border-slate-200/90 overflow-hidden max-h-44 overflow-y-auto animate-in fade-in-50 duration-150">
              {filteredAgencies.length === 0 ? (
                <div className="px-3 py-2.5 text-xs text-slate-400 text-center">
                  Aucune agence trouvée
                </div>
              ) : (
                <ul role="listbox" className="divide-y divide-slate-100">
                  {filteredAgencies.map((agency, idx) => {
                    const closed = isAgenceClosed(agency);
                    const isHighlighted = idx === highlightedIndex;
                    const isCurrent = selectedAgency?.ageId === agency.ageId;
                    return (
                      <li key={agency.ageId}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isCurrent}
                          onMouseEnter={() => setHighlightedIndex(idx)}
                          onClick={() => handlePickAgency(agency)}
                          className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                            isHighlighted ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: closed ? '#94a3b8' : primaryColor }}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 truncate">
                                {agency.ageDescription || 'Agence'}
                              </p>
                              {agency.ageVille && (
                                <p className="text-[10px] text-slate-400 truncate">
                                  {agency.ageVille}
                                </p>
                              )}
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-semibold shrink-0 ${
                              closed ? 'text-slate-400' : 'text-emerald-700'
                            }`}
                          >
                            {closed ? 'Fermé' : 'Ouvert'}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Bouton "Voir la carte" */}
        <button
          type="button"
          onClick={onOpenMap}
          className="pointer-events-auto shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/95 backdrop-blur-xs text-slate-800 hover:text-emerald-800 hover:bg-white rounded-xl shadow-md border border-slate-200/80 text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <MapIcon className="w-3.5 h-3.5 text-emerald-700" />
          <span>Voir la carte</span>
        </button>
      </div>

      {/* ── Carte Leaflet ── */}
      <MapContainer
        center={mapCenter}
        zoom={13}
        className="w-full h-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap'
        />

        <MiniMapResize />
        <MiniMapRecenter lat={centerLat} lng={centerLng} recenterTrigger={recenterTrigger} />

        {/* Marqueurs des agences avec détection au survol et au clic */}
        {agencies
          .filter((a) => a.ageLatitude != null && a.ageLongitude != null)
          .map((agency) => {
            const isSelected = selectedAgency?.ageId === agency.ageId;
            const isClosed = isAgenceClosed(agency);
            const color = isClosed ? '#94a3b8' : primaryColor;
            return (
              <Marker
                key={agency.ageId}
                position={[agency.ageLatitude, agency.ageLongitude]}
                icon={createMiniPin(color, isSelected)}
                eventHandlers={{
                  click: () => onSelectAgency && onSelectAgency(agency),
                  mouseover: () => onSelectAgency && onSelectAgency(agency),
                }}
              />
            );
          })}
      </MapContainer>

      {/* ── Fiche Flottante Google Maps en Bas : Agence Active ── */}
      {selectedAgency && (() => {
        return (
          <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-4 z-[1000] pointer-events-auto animate-in fade-in-50 duration-150">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 p-3 sm:p-3.5 flex items-center justify-between gap-3">
              {/* Informations textuelles compactes en minuscule (style Google Maps) */}
              <div
                onClick={onOpenMap}
                className="min-w-0 flex-1 cursor-pointer select-none"
                title="Cliquer pour voir le détail de l'agence"
              >
                {/* Ligne 1 : Nom de l'agence */}
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate tracking-tight">
                    {selectedAgency.ageDescription || 'Agence'}
                  </h4>
                </div>

                {/* Ligne 2 : Statut d'ouverture en vert minuscule */}
                <div className="mt-0.5 text-[11px] font-semibold text-emerald-700 lowercase flex items-center gap-1.5">
                  <span>{isOpen ? `ouvert · ferme à ${closingTime}` : 'fermé'}</span>
                </div>

                {/* Ligne 3 : Temps estimé et personnes en attente */}
                <div className="mt-0.5 text-[10px] sm:text-[11px] text-slate-500 lowercase flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{waitTimeLabel} d'attente</span>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{waitingClientsLabel} en attente</span>
                  </span>
                </div>
              </div>

              {/* Boutons d'action circulaires */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Bouton Itinéraire (Rond bleu ciel style Google Maps) */}
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  title="Itinéraire Google Maps"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-700 border border-sky-200/90 flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-xs cursor-pointer"
                >
                  <Navigation className="w-4 h-4 fill-sky-700 text-sky-700" />
                </a>

                {/* Bouton Avis / Satisfaction (Rond ambre doré) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onOpenSatisfaction) {
                      onOpenSatisfaction(selectedAgency);
                    }
                  }}
                  title="Donner votre avis (Satisfaction)"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-700 border border-amber-200/90 flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-xs cursor-pointer"
                >
                  <img src="/satisfaction.png" alt="Satisfaction" className="w-5 h-5 object-contain" />
                </button>

                {/* Bouton Prendre un ticket (Rond vert BNI) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onOpenTicket) {
                      onOpenTicket(selectedAgency);
                    } else if (onOpenMap) {
                      onOpenMap();
                    }
                  }}
                  title="Prendre un ticket directement"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  <img src="/ticket.png" alt="Ticket" className="w-5 h-5 object-contain" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

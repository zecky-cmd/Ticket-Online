import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Map as MapIcon, Clock, Users, Navigation } from 'lucide-react';
import { getAffluence } from '../../../theme/affluence';

/**
 * Crée un marker circulaire moderne pour la mini-carte
 */
function createMiniPin(color = '#00865D', isSelected = false) {
  const size = isSelected ? 30 : 22;
  return L.divIcon({
    className: 'custom-mini-pin',
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; cursor: pointer;">
        ${isSelected ? '<span style="position: absolute; width: 40px; height: 40px; border-radius: 9999px; background: rgba(0, 134, 93, 0.25); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>' : ''}
        <div style="width: ${size}px; height: ${size}px; border-radius: 9999px; background: ${color}; border: 3px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.25); display: flex; align-items: center; justify-content: center;">
          <div style="width: 6px; height: 6px; border-radius: 9999px; background: white;"></div>
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function MiniMapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 13, { animate: true });
    }
  }, [center, map]);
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

/**
 * Détermine l'heure de fermeture au format minuscule (ex: "18h00" ou "20h00")
 */
function formatClosingTime(agency) {
  if (agency?.openUntil) return agency.openUntil.toLowerCase();
  if (agency?.hours) {
    const parts = agency.hours.split(/[-–à]/);
    if (parts.length > 1) {
      return parts[parts.length - 1].trim().toLowerCase();
    }
  }
  return '18h00';
}

export default function HomeMiniMap({
  agencies = [],
  selectedAgency,
  onSelectAgency,
  onOpenMap,
  onOpenTicket,
  onOpenSatisfaction,
  primaryColor = '#00865D'
}) {
  const defaultCenter = [5.3484, -4.0150]; // Abidjan Cocody
  const mapCenter = selectedAgency?.lat && selectedAgency?.lng
    ? [selectedAgency.lat, selectedAgency.lng]
    : defaultCenter;

  return (
    <div className="w-full h-full min-h-[300px] sm:min-h-[340px] relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm bg-slate-100 isolate z-0">
      {/* ── Bouton Flottant en Haut à Droite : "Voir la carte" ── */}
      <div className="absolute top-3.5 right-3.5 z-[1000]">
        <button
          type="button"
          onClick={onOpenMap}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/95 backdrop-blur-xs text-slate-800 hover:text-emerald-800 hover:bg-white rounded-xl shadow-md border border-slate-200/80 text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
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
        <MiniMapRecenter center={mapCenter} />

        {/* Marqueurs des agences avec détection au survol et au clic */}
        {agencies
          .filter((a) => a.lat != null && a.lng != null)
          .map((agency) => {
            const isSelected = selectedAgency?.id === agency.id;
            const aff = getAffluence(agency.affluence);
            const color = aff?.color || primaryColor;
            return (
              <Marker
                key={agency.id}
                position={[agency.lat, agency.lng]}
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
        const selectedAff = getAffluence(selectedAgency.affluence);
        const waitTime = selectedAgency.currentWaitTime || (selectedAgency.waitMinutes != null ? `${selectedAgency.waitMinutes} min` : '0 min');
        const waitingCount = selectedAgency.waitingClients ?? 0;
        const closingTime = formatClosingTime(selectedAgency);
        const isOpen = selectedAgency.status !== 'Fermé';
        const hasCoordinates = selectedAgency.lat != null && selectedAgency.lng != null;
        const directionsUrl = hasCoordinates
          ? `https://www.google.com/maps/dir/?api=1&destination=${selectedAgency.lat},${selectedAgency.lng}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((selectedAgency.name || 'BNI') + ' ' + (selectedAgency.commune || ''))}`;

        return (
          <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-4 z-[1000] pointer-events-auto animate-in fade-in-50 duration-150">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 p-3 sm:p-3.5 flex items-center justify-between gap-3">
              {/* Informations textuelles compactes en minuscule (style Google Maps) */}
              <div
                onClick={onOpenMap}
                className="min-w-0 flex-1 cursor-pointer select-none"
                title="Cliquer pour voir le détail de l'agence"
              >
                {/* Ligne 1 : Nom + pastille affluence */}
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate tracking-tight">
                    {selectedAgency.name || 'Agence'}
                  </h4>
                  <span
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold lowercase shrink-0 border"
                    style={{
                      backgroundColor: selectedAff.color + '15',
                      color: selectedAff.color,
                      borderColor: selectedAff.color + '30',
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedAff.color }} />
                    {selectedAff.label?.toLowerCase() || 'fluide'}
                  </span>
                </div>

                {/* Ligne 2 : Statut d'ouverture en vert minuscule */}
                <div className="mt-0.5 text-[11px] font-semibold text-emerald-700 lowercase flex items-center gap-1.5">
                  <span>{isOpen ? `ouvert · ferme à ${closingTime}` : 'fermé'}</span>
                </div>

                {/* Ligne 3 : Temps estimé et personnes en attente */}
                <div className="mt-0.5 text-[10px] sm:text-[11px] text-slate-500 lowercase flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{waitTime} d'attente</span>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{waitingCount} {waitingCount > 1 ? 'personnes' : 'personne'} en attente</span>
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

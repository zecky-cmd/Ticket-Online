import { ChevronRight, Navigation } from 'lucide-react';
import { getGabState } from '../../../theme/gab';
import { formatDistance } from '../utils/geoUtils';

/**
 * Card horizontale d'agence — style maquette
 * Affiche : pastille d'état, nom, quartier · horaire, distance GPS si géolocalisé, temps d'attente, flèche.
 * Variante GAB : pastille d'état, badge « GAB », 24h/24 et opérations — sans indicateurs d'attente.
 */
export default function AgencyCard({ agency, isSelected, onClick }) {
  const isGab = agency.kind === 'gab';
  const gabState = isGab ? getGabState(agency.etat) : null;
  const isClosed = agency.status === 'Fermé';
  const dotColor = isGab ? gabState.color : (isClosed ? '#94a3b8' : '#008056');
  const distanceFormatted = formatDistance(agency.distance);

  // Effectifs présents par famille (entiers du contrat agencesLive)
  const caisseOperators = agency.caisse?.operatorsPresent;
  const gestionnaireOperators = agency.gestionnaire?.operatorsPresent;
  const operatorsSummary = !isGab
    ? [
        caisseOperators != null ? `${caisseOperators} caissier${caisseOperators > 1 ? 's' : ''}` : null,
        gestionnaireOperators != null
          ? `${gestionnaireOperators} gestionnaire${gestionnaireOperators > 1 ? 's' : ''}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  const subline = isGab
    ? [agency.h24 ? '24h/24' : '', agency.city].filter(Boolean).join(' · ')
    : [agency.city, operatorsSummary, agency.openUntil ? `ouverte jusqu'à ${agency.openUntil}` : '']
        .filter(Boolean)
        .join(' · ');

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3.5 border rounded-2xl transition-all cursor-pointer text-left ${
        isSelected
          ? 'bg-primary-50/60 border-primary-500/40 shadow-sm ring-1 ring-primary-500/20'
          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      {/* Pastille + infos agence / GAB */}
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`${isGab ? 'w-2.5 h-2.5 rounded-[4px]' : 'w-2.5 h-2.5 rounded-full'} flex-shrink-0 mt-0.5`}
          style={{ backgroundColor: dotColor }}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-slate-900 text-sm leading-snug truncate">
              {agency.name}
            </p>
            {isGab && (
              <span
                className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold"
                style={{ backgroundColor: `${gabState.color}1a`, color: gabState.color }}
              >
                GAB
              </span>
            )}
            {distanceFormatted && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">
                <Navigation className="w-2.5 h-2.5" />
                <span>{distanceFormatted}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {subline || (isGab ? 'GAB' : '')}
          </p>
        </div>
      </div>

      {/* Temps d'attente + personnes en attente (agence) / état (GAB) + flèche */}
      <div className="flex items-center gap-1.5 flex-shrink-0 ml-3">
        {isGab ? (
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-extrabold"
            style={{ backgroundColor: `${gabState.color}1a`, color: gabState.color }}
          >
            {gabState.label}
          </span>
        ) : (
          <div className="flex flex-col items-end gap-1 text-right">
            {/* Caisse */}
            <div className="flex items-center gap-1 text-[11px] leading-tight">
              <span className="text-[10px] font-bold text-slate-500">Caisse :</span>
              <span className="font-extrabold text-slate-900 text-xs">
                {agency.caisse?.waitMinutes != null ? `${agency.caisse.waitMinutes} min` : (agency.waitMinutes != null ? `${agency.waitMinutes} min` : '0 min')}
              </span>
              <span className="text-slate-400 text-[10px]">
                ({agency.caisse?.waiting ?? 0} <span className="hidden sm:inline">en att.</span>)
              </span>
            </div>
            {/* Gestionnaire */}
            <div className="flex items-center gap-1 text-[11px] leading-tight">
              <span className="text-[10px] font-bold text-slate-500">Gestionnaire :</span>
              <span className="font-extrabold text-slate-900 text-xs">
                {agency.gestionnaire?.waitMinutes != null ? `${agency.gestionnaire.waitMinutes} min` : (agency.waitMinutes != null ? `${agency.waitMinutes} min` : '0 min')}
              </span>
              <span className="text-slate-400 text-[10px]">
                ({agency.gestionnaire?.waiting ?? 0} <span className="hidden sm:inline">en att.</span>)
              </span>
            </div>
          </div>
        )}
        <ChevronRight className="w-4 h-4 text-slate-400" />
      </div>
    </button>
  );
}

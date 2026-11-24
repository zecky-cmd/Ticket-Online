import { AFFLUENCE } from '../../../theme/affluence';

// Conforme aux 3 valeurs réelles de str_ageaffluence (fluide, moyenne, forte)
const FILTERS = ['toutes', 'fluide', 'moyenne', 'forte'];

// Filtre de type d'établissement : tous, agences uniquement, GAB uniquement
const TYPES = [
  { key: 'tous', label: 'Tous', color: '#64748b' },
  { key: 'agences', label: 'Agences', color: '#008056' },
  { key: 'gabs', label: 'GAB', color: '#7c3aed' },
];

/**
 * Barre de filtres de la carte :
 * - type d'établissement (Tous / Agences / GAB) ;
 * - affluence temps réel S2Q (Toutes, Fluides, Moyennes, Fortes) — agences uniquement.
 */
export default function AgencyFilterBar({
  activeType,
  onTypeChange,
  activeFilter,
  onFilterChange,
}) {
  return (
    <div className="flex flex-col gap-1.5 shrink-0">
      {/* Filtre de type : Agences / GAB */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
        {TYPES.map((t) => {
          const isActive = activeType === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onTypeChange(t.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: isActive ? '#ffffff' : t.color }}
              />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Filtre d'affluence (sans effet sur les GAB) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {FILTERS.map((f) => {
          const isActive = activeFilter === f;
          const config = AFFLUENCE[f];
          return (
            <button
              key={f}
              type="button"
              onClick={() => onFilterChange(f)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {config && (
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: config.color }}
                />
              )}
              {f === 'toutes' ? 'Toutes' : config?.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

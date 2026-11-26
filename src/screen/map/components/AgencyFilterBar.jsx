// Filtre de type d'établissement : tous, agences uniquement, GAB uniquement
const TYPES = [
  { key: 'tous', label: 'Tous', color: '#64748b' },
  { key: 'agences', label: 'Agences', color: '#008056' },
  { key: 'gabs', label: 'GAB', color: '#7c3aed' },
];

/**
 * Barre de filtres de la carte :
 * - type d'établissement (Tous / Agences / GAB)
 */
export default function AgencyFilterBar({
  activeType,
  onTypeChange,
}) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 shrink-0">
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
  );
}

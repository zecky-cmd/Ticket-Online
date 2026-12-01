import { Users, ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';

/** Tendance des 60 dernières minutes (str_agetrend). */
const TREND_CONFIG = {
  en_amelioration: { label: 'En amélioration', color: '#059669', Icon: TrendingUp },
  stable: { label: 'Stable', color: '#64748b', Icon: Minus },
  en_degradation: { label: 'En dégradation', color: '#dc2626', Icon: TrendingDown },
};

/**
 * Sous-carte de ventilation par pôle (Caisse / Gestionnaire).
 */
function RoleQueueCard({ label, data, singularRole, pluralRole }) {
  const operators = data?.operatorsPresent;

  return (
    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
        {label}
      </div>
      <div className="mt-1 text-sm font-extrabold text-slate-900">
        {data?.waiting ?? 0}{' '}
        <span className="text-[11px] font-medium text-slate-500">en attente</span>
      </div>
      <div className="text-[11px] text-slate-500">
        {data?.currentWaitTime ||
          (data?.waitMinutes != null ? `${data.waitMinutes} min` : '—')}
      </div>
      {operators != null && (
        <div className="text-[10px] text-slate-400">
          {operators} {operators > 1 ? pluralRole : singularRole}
        </div>
      )}
    </div>
  );
}

/**
 * Colonne 1 de la section Fluidité : Carte statistique temps réel d'une agence
 * (compteur d'attente, ventilation Caisse / Gestionnaire, détail par opération).
 *
 * @param {Object} props
 * @param {Object|null} props.agency - Agence active à afficher (ou null si indisponible)
 * @param {boolean} [props.loading=false] - Indique si les agences sont en cours de chargement
 * @param {() => void} props.onOpenMap - Action d'ouverture de la carte complète des agences
 */
export default function HomeAgencyStatsCard({ agency, loading = false, onOpenMap }) {
  if (!agency) {
    return (
      <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center min-h-[220px]">
        {loading ? (
          <p className="text-sm font-bold text-slate-500">Chargement des agences…</p>
        ) : (
          <>
            <p className="text-sm font-bold text-slate-500">Aucune agence disponible</p>
            <p className="text-xs text-slate-400 mt-1">
              Les données temps réel sont momentanément indisponibles.
            </p>
          </>
        )}
      </div>
    );
  }

  const isClosed = agency.affluence === 'fermee' || agency.status === 'Fermé';
  const waitingCount = agency.waitingClients ?? 0;
  const trend = TREND_CONFIG[agency.trend] || null;
  const caisse = agency.caisse;
  const gestionnaire = agency.gestionnaire;
  const hasSplit = caisse?.waiting != null || gestionnaire?.waiting != null;
  const topPrestations = [...(agency.prestations || [])]
    .filter((p) => p.waiting > 0 || p.waitMinutes > 0)
    .sort((a, b) => (b.waitMinutes ?? 0) - (a.waitMinutes ?? 0))
    .slice(0, 3);

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-slate-100 flex flex-col justify-between">
      <div>
        {/* Nom de l'agence & Statut */}
        <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {agency.name || 'Agence'}
          </h2>

          <div className="flex items-center gap-2 flex-wrap">
            {trend && (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: trend.color + '12',
                  color: trend.color,
                  borderColor: trend.color + '30',
                }}
              >
                <trend.Icon className="w-3 h-3" />
                {trend.label}
              </span>
            )}
          </div>
        </div>

        {/* Compteur Clé : Clients en attente */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
              <Users className="w-4 h-4 text-emerald-700" />
              <span>En attente</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Clients actuellement en agence
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {String(waitingCount).padStart(2, '0')}
          </div>
        </div>

        {/* Ventilation caisse / gestionnaire (nouveaux indicateurs S2Q V3) */}
        {hasSplit && !isClosed && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <RoleQueueCard
              label="Caisse"
              data={caisse}
              singularRole="caissier"
              pluralRole="caissiers"
            />
            <RoleQueueCard
              label="Gestionnaire"
              data={gestionnaire}
              singularRole="gestionnaire"
              pluralRole="gestionnaires"
            />
          </div>
        )}

        {/* Détail par opération (prestations[] d'agencesLive) */}
        {!isClosed && topPrestations.length > 0 && (
          <div className="mt-3">
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">
              Par opération
            </div>
            <div className="space-y-1.5">
              {topPrestations.map((p) => (
                <div key={p.id || p.name} className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-600 truncate">{p.name || 'Opération'}</span>
                  <span className="font-bold text-slate-800 shrink-0">
                    {p.waiting ?? 0} en attente ·{' '}
                    {p.waitMinutes != null ? `${p.waitMinutes} min` : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bouton CTA Bas de Carte */}
      <div className="mt-6 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onOpenMap}
          className="w-full py-3 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>Voir le détail de l'agence</span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
  );
}

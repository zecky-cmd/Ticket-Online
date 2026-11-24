import { Users, Clock, ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import HomeMiniMap from './HomeMiniMap';
import { getAffluence } from '../../../theme/affluence';

/** Tendance des 60 dernières minutes (str_agetrend). */
const TREND_CONFIG = {
  en_amelioration: { label: 'En amélioration', color: '#059669', Icon: TrendingUp },
  stable: { label: 'Stable', color: '#64748b', Icon: Minus },
  en_degradation: { label: 'En dégradation', color: '#dc2626', Icon: TrendingDown },
};

/**
 * Section Fluidité en Temps Réel
 *
 * Colonne 1 : Carte d'affluence temps réel de l'agence sélectionnée (Stats, Compteurs, Sparkline SVG)
 * Colonne 2 : Mini-carte géographique interactive avec agences et marqueurs
 */
export default function HomeFluiditySection({
  agencies = [],
  agenciesLoading = false,
  selectedAgency,
  onSelectAgency,
  onOpenMap,
  onOpenTicket,
  onOpenSatisfaction,
  primaryColor = '#00865D'
}) {
  // Agence active : celle sélectionnée ou la première de la liste (aucune donnée simulée)
  const activeAgency = selectedAgency || agencies[0] || null;

  // Aucune donnée d'agence : état vide honnête (pas de fausse agence de secours)
  if (!activeAgency) {
    return (
      <section className="mt-8 sm:mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center min-h-[220px]">
            {agenciesLoading ? (
              <>
                <p className="text-sm font-bold text-slate-500">Chargement des agences…</p>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-slate-500">Aucune agence disponible</p>
                <p className="text-xs text-slate-400 mt-1">
                  Les données temps réel sont momentanément indisponibles.
                </p>
              </>
            )}
          </div>

          <div className="lg:col-span-6 min-h-[320px] sm:min-h-[380px] lg:min-h-full">
            <HomeMiniMap
              agencies={agencies}
              selectedAgency={null}
              onSelectAgency={onSelectAgency}
              onOpenMap={onOpenMap}
              onOpenTicket={onOpenTicket}
              onOpenSatisfaction={onOpenSatisfaction}
              primaryColor={primaryColor}
            />
          </div>
        </div>
      </section>
    );
  }

  const aff = getAffluence(activeAgency.affluence);
  const isClosed = activeAgency.affluence === 'fermee' || activeAgency.status === 'Fermé';
  const waitTime = isClosed
    ? '—'
    : activeAgency.currentWaitTime || (activeAgency.waitMinutes != null ? `${activeAgency.waitMinutes} min` : '0 min');
  const waitingCount = activeAgency.waitingClients ?? 0;
  const trend = TREND_CONFIG[activeAgency.trend] || null;
  const caisse = activeAgency.caisse;
  const gestionnaire = activeAgency.gestionnaire;
  const hasSplit = caisse?.waiting != null || gestionnaire?.waiting != null;
  const topPrestations = [...(activeAgency.prestations || [])]
    .filter((p) => p.waiting > 0 || p.waitMinutes > 0)
    .sort((a, b) => (b.waitMinutes ?? 0) - (a.waitMinutes ?? 0))
    .slice(0, 3);

  return (
    <section className="mt-8 sm:mt-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* ── Colonne Gauche : Carte Statistique de l'Agence ── */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            {/* Nom de l'agence & Statut */}
            <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {activeAgency.name || 'Agence'}
              </h2>

              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border"
                  style={{
                    backgroundColor: aff.color + '18',
                    color: aff.color,
                    borderColor: aff.color + '40',
                  }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: aff.color }} />
                  {aff.label || 'Fluide'}
                </span>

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

            {/* Deux Compteurs Clés */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              {/* Clients en attente */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
                  <Users className="w-4 h-4 text-emerald-700" />
                  <span>En attente</span>
                </div>
                <div className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {String(waitingCount).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Clients en agence
                </div>
              </div>

              {/* Temps d'attente estimé */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <span>Attente estimée</span>
                </div>
                <div className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {waitTime}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Avant votre passage
                </div>
              </div>
            </div>

            {/* Ventilation caisse / gestionnaire (nouveaux indicateurs S2Q V3) */}
            {hasSplit && !isClosed && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Caisse</div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900">
                    {caisse?.waiting ?? 0}{' '}
                    <span className="text-[11px] font-medium text-slate-500">en attente</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {caisse?.currentWaitTime ||
                      (caisse?.waitMinutes != null ? `${caisse.waitMinutes} min` : '—')}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Gestionnaire</div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900">
                    {gestionnaire?.waiting ?? 0}{' '}
                    <span className="text-[11px] font-medium text-slate-500">en attente</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {gestionnaire?.currentWaitTime ||
                      (gestionnaire?.waitMinutes != null ? `${gestionnaire.waitMinutes} min` : '—')}
                  </div>
                </div>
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

            <div className="mt-6 pt-2">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Fréquentation de la journée</span>
                <span className="font-semibold text-emerald-700">Pic estimé à 12h</span>
              </div>
              <div className="w-full h-18 sm:h-20 relative">
                <svg viewBox="0 0 400 90" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="curveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={primaryColor} stopOpacity="0.25" />
                      <stop offset="100%" stopColor={primaryColor} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Zone de remplissage sous la courbe */}
                  <path
                    d="M 0 75 Q 70 65, 120 70 T 220 50 T 300 35 T 400 20 L 400 90 L 0 90 Z"
                    fill="url(#curveGradient)"
                  />
                  {/* Ligne principale de la courbe */}
                  <path
                    d="M 0 75 Q 70 65, 120 70 T 220 50 T 300 35 T 400 20"
                    fill="none"
                    stroke={primaryColor}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Points de données clés */}
                  <circle cx="0" cy="75" r="4.5" fill="white" stroke={primaryColor} strokeWidth="3" />
                  <circle cx="120" cy="70" r="4.5" fill="white" stroke={primaryColor} strokeWidth="3" />
                  <circle cx="220" cy="50" r="4.5" fill="white" stroke={primaryColor} strokeWidth="3" />
                  <circle cx="300" cy="35" r="4.5" fill="white" stroke={primaryColor} strokeWidth="3" />
                  <circle cx="400" cy="20" r="5" fill={primaryColor} stroke="white" strokeWidth="3" />
                </svg>
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 mt-2 px-1">
                <span>08h00</span>
                <span>10h00</span>
                <span>12h00</span>
                <span>14h00</span>
                <span>16h30</span>
              </div>
            </div>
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

        {/* ── Colonne Droite : Mini-Carte Interactive ── */}
        <div className="lg:col-span-6 min-h-[320px] sm:min-h-[380px] lg:min-h-full">
          <HomeMiniMap
            agencies={agencies}
            selectedAgency={activeAgency}
            onSelectAgency={onSelectAgency}
            onOpenMap={onOpenMap}
            onOpenTicket={onOpenTicket}
            onOpenSatisfaction={onOpenSatisfaction}
            primaryColor={primaryColor}
          />
        </div>
      </div>
    </section>
  );
}


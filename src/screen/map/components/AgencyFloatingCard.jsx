import { MapPin, Phone, Clock, X, RotateCcw, Compass, Navigation, Landmark, Wallet, Wrench, Accessibility, Smile } from 'lucide-react';
import Button from '../../../components/Button';
import Link from '../../../components/Link';
import { getAgenceSummary } from '../../../hooks/useAgence';
import useSociete from '../../../hooks/useSociete';
import { formatDistance } from '../utils/geoUtils';
import { getGabState, getGabTypeLabel, getGabEmplacementLabel } from '../../../theme/gab';

/** Obtient la date de maintenance formatée (JJ/MM/AAAA) */
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Fiche flottante d'agence ancrée sur la carte
 * (bas-gauche sur desktop, bottom sheet sur mobile — sans occulter la carte).
 * Variante GAB : état, opérations et informations pratiques — pas de prise de ticket.
 */
export default function AgencyFloatingCard({ agency, theme, onClose, onReset, onTakeTicket, onSatisfaction }) {
  const { brandLetter } = useSociete();
  const { isGab, isClosed, isOpen, caisse, gestionnaire, directionsUrl } = getAgenceSummary(agency);
  const gabState = isGab ? getGabState(agency.gabEtat) : null;

  const gabOps = isGab
    ? [
        agency.gabRetrait && 'Retrait',
        agency.gabDepot && 'Dépôt',
        agency.gabPaiement && 'Paiement',
        agency.gabChange && 'Change',
      ].filter(Boolean)
    : [];

  return (
    <div className="absolute left-2 right-2 bottom-2 sm:left-3 sm:right-auto sm:bottom-3 sm:w-[360px] z-[1100] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in-50 duration-200">

      {/* En-tête */}
      <div className="flex items-start gap-3 p-3.5 pb-2.5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
          style={{ backgroundColor: isGab ? gabState.color : theme?.colors?.primary }}
        >
          {isGab ? <Landmark className="w-5 h-5" /> : <span className="font-black text-sm">{brandLetter}</span>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-extrabold text-sm text-slate-900 truncate">{agency.ageDescription}</h4>
            {isGab && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold" style={{ backgroundColor: `${gabState.color}1a`, color: gabState.color }}>
                GAB
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 truncate">
            {isGab
              ? [getGabTypeLabel(agency.gabType), agency.ageVille].filter(Boolean).join(' · ')
              : agency.ageVille}
          </p>
          {isGab ? (
            <span
              className="inline-flex items-center gap-1.5 mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: `${gabState.color}1a`, color: gabState.color }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: gabState.color }} />
              {gabState.label}
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isOpen ? 'bg-primary-50 text-primary-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-primary-500' : 'bg-slate-400'}`} />
              {isClosed ? 'Fermé' : (agency.ageStatus || 'Ouvert')}
            </span>
          )}
          {formatDistance(agency.distance) && (
            <span className="inline-flex items-center gap-1 mt-1 ml-1.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Navigation className="w-2.5 h-2.5" />
              <span>à {formatDistance(agency.distance)}</span>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer text-slate-400 hover:text-slate-600 shrink-0"
          aria-label="Fermer la fiche"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Ventilation Affluence Caisse & Gestionnaire (pour les agences) */}
      {!isGab && (
        <div className="px-3.5 pb-2.5">
          <div className="grid grid-cols-2 gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                Caisse
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-extrabold text-xs text-slate-900">
                  {caisse.waitLabel}
                </span>
                <span className="text-[10px] text-slate-400">
                  ({caisse.waiting} en att.)
                </span>
              </div>
              {caisse.operatorsLabel && (
                <span className="text-[10px] text-slate-400">
                  {caisse.operatorsLabel}
                </span>
              )}
            </div>

            <div className="flex flex-col border-l border-slate-200/80 pl-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-600 shrink-0" />
                Gestionnaire
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-extrabold text-xs text-slate-900">
                  {gestionnaire.waitLabel}
                </span>
                <span className="text-[10px] text-slate-400">
                  ({gestionnaire.waiting} en att.)
                </span>
              </div>
              {gestionnaire.operatorsLabel && (
                <span className="text-[10px] text-slate-400">
                  {gestionnaire.operatorsLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Informations */}
      <div className="px-3.5 pb-3 space-y-1.5 text-xs text-slate-600">
        {agency.ageLocalisation && (
          <p className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-primary-500 shrink-0" />
            <span className="line-clamp-2">{agency.ageLocalisation}</span>
          </p>
        )}

        {isGab && (
          <>
            {agency.gabTerminalId && (
              <p className="flex items-center gap-2">
                <Landmark className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span>Terminal {agency.gabTerminalId}</span>
              </p>
            )}
            {(agency.gab24h || agency.gabEmplacement) && (
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span>
                  {[agency.gab24h ? '24h/24' : '', getGabEmplacementLabel(agency.gabEmplacement)]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </p>
            )}
            {gabOps.length > 0 && (
              <div className="flex items-center flex-wrap gap-1.5 pt-1">
                {gabOps.map((op) => (
                  <span
                    key={op}
                    className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold"
                  >
                    {op}
                  </span>
                ))}
              </div>
            )}
            {agency.gabDevises && (
              <p className="flex items-center gap-2">
                <Wallet className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span>
                  Devises : {agency.gabDevises}
                  {agency.gabMontantMax != null ? ` · max ${agency.gabMontantMax.toLocaleString('fr-FR')} F` : ''}
                </span>
              </p>
            )}
            {agency.gabProchaineMaintenance && (
              <p className="flex items-center gap-2">
                <Wrench className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span>Prochaine maintenance : {formatDate(agency.gabProchaineMaintenance)}</span>
              </p>
            )}
            {agency.gabAccesPmr && (
              <p className="flex items-center gap-2">
                <Accessibility className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span>Accès PMR</span>
              </p>
            )}
          </>
        )}

        {!isGab && (
          <>
            {agency.agePhone && (
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span>{agency.agePhone}</span>
              </p>
            )}
            {agency.ageHours && (
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span className="line-clamp-2">{agency.ageHours}</span>
              </p>
            )}
          </>
        )}
      </div>

      {/* Actions */}
      <div className="px-3.5 pb-3.5 space-y-2">
        {isGab ? (
          <Link
            to={directionsUrl}
            className="w-full min-h-[44px] px-3 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            style={{ backgroundColor: theme?.colors?.primary }}
          >
            <Compass className="w-3.5 h-3.5" />
            Itinéraire vers ce GAB
          </Link>
        ) : (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              primaryColor={theme?.colors?.primary}
              iconStart={<img src="/ticket.png" alt="Ticket" className="w-4 h-4 object-contain" />}
              onClick={() => onTakeTicket(agency)}
              className="flex-1 min-h-[44px] font-bold text-xs px-2 truncate justify-center"
            >
              Prendre un ticket
            </Button>

            {onSatisfaction && (
              <button
                type="button"
                onClick={() => onSatisfaction(agency)}
                className="flex-1 min-h-[44px] px-2 rounded-xl bg-amber-50 hover:bg-amber-100/80 text-amber-800 border border-amber-200/80 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs hover:scale-[1.01] active:scale-[0.98] cursor-pointer truncate"
                title="Donner votre avis sur cette agence"
              >
                <Smile className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="truncate">Votre avis</span>
              </button>
            )}
          </div>
        )}

        <div className="flex gap-2">
          {!isGab && (
            <Link
              to={directionsUrl}
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-white hover:bg-primary-50 text-primary-500 border border-primary-500 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              Itinéraire
            </Link>
          )}
          <button
            type="button"
            onClick={onReset}
            className="flex-1 min-h-[40px] px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            title="Réinitialiser la carte"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
}

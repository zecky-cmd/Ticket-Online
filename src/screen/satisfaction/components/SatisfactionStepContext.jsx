import { useState, useMemo } from 'react';
import {
  MapPin,
  Phone,
  Check,
  CreditCard,
  Landmark,
  Briefcase,
  FileText,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import SearchSelect from '../../../globalComponents/ui/SearchSelect';
import Button from '../../../globalComponents/ui/Button';

/** 4 colonnes x 2 lignes = 8 prestations max par vue */
const PAGE_SIZE = 8;

/** Icônes de secours selon le type de service ou le nom */
function getServiceFallbackIcon(name = '', type = '') {
  const n = name.toLowerCase();
  if (n.includes('caisse') || n.includes('guichet') || type === 'caisse') return CreditCard;
  if (n.includes('compte') || n.includes('client')) return Landmark;
  if (n.includes('credit') || n.includes('prêt') || n.includes('produit')) return Briefcase;
  return FileText;
}

/**
 * Grille de prestations paginée avec chevrons < et > (Style Sobre & Moderne)
 * 4 colonnes x 2 lignes max par page (8 tuiles max)
 */
function ServicePrestationsPagedGrid({
  serviceGroup,
  prestations = [],
  selectedPrestationId,
  onSelectPrestation,
  primaryColor = '#008056',
}) {
  const [page, setPage] = useState(0);
  const totalCount = prestations.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const visiblePrestations = useMemo(() => {
    const start = page * PAGE_SIZE;
    return prestations.slice(start, start + PAGE_SIZE);
  }, [prestations, page]);

  const ServiceIcon = getServiceFallbackIcon(serviceGroup.name, serviceGroup.serviceType);
  const hasPagination = totalPages > 1;

  return (
    <div className="rounded-2xl p-3 sm:p-3.5 bg-white border border-slate-200/80 shadow-2xs">
      {/* En-tête du service */}
      <div className="flex items-center gap-2 pb-2.5 mb-2 border-b border-slate-100">
        <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
          {serviceGroup.image ? (
            <img
              src={serviceGroup.image}
              alt=""
              className="w-3.5 h-3.5 object-contain"
            />
          ) : (
            <ServiceIcon className="w-3.5 h-3.5" />
          )}
        </div>

        <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 tracking-tight">
          {serviceGroup.name}
        </h4>

        {hasPagination && (
          <span className="text-[10px] font-semibold text-slate-400 ml-1">
            (Page {page + 1}/{totalPages})
          </span>
        )}

        <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200/60">
          {totalCount}
        </span>
      </div>

      {/* Grille 4x2 avec chevrons latéraux */}
      <div className="flex items-center gap-1 sm:gap-2">
        {hasPagination && (
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 disabled:hover:bg-transparent transition-all cursor-pointer shrink-0"
            title="Précédent"
            aria-label="Précédent"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
          {visiblePrestations.map((pres) => {
            const isSelected = selectedPrestationId === pres.id;
            const PresIcon = getServiceFallbackIcon(pres.name, pres.serviceType);

            return (
              <button
                key={pres.id}
                type="button"
                onClick={() => onSelectPrestation(pres, serviceGroup)}
                className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl text-center transition-all cursor-pointer relative select-none shadow-2xs group min-h-[92px] ${
                  isSelected
                    ? 'bg-slate-50 border-2 text-slate-900 shadow-sm ring-2 ring-emerald-500/15'
                    : 'bg-white hover:bg-slate-50/80 hover:border-slate-300 border border-slate-200 text-slate-700'
                }`}
                style={{
                  borderColor: isSelected ? primaryColor : undefined,
                }}
              >
                {/* Pastille coche en haut à droite si sélectionné */}
                {isSelected && (
                  <span
                    className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] shadow-xs"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}

                {/* Icône de la prestation */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center mb-1.5 transition-colors ${
                    isSelected
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                  }`}
                >
                  {pres.image ? (
                    <img
                      src={pres.image}
                      alt=""
                      className="w-4 h-4 object-contain"
                    />
                  ) : (
                    <PresIcon className="w-4 h-4" />
                  )}
                </div>

                {/* Nom de la prestation */}
                <span
                  className={`text-xs leading-tight line-clamp-2 ${
                    isSelected ? 'font-black text-slate-950' : 'font-bold text-slate-800'
                  }`}
                >
                  {pres.name}
                </span>
              </button>
            );
          })}
        </div>

        {hasPagination && (
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 disabled:hover:bg-transparent transition-all cursor-pointer shrink-0"
            title="Suivant"
            aria-label="Suivant"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Étape Opération — Agence & Prestations unifiées pour la Satisfaction
 * Processus identique au parcours Ticket :
 * 1. Sélection de l'agence
 * 2. Affichage direct des services et prestations groupées (grille 4x2 paginée)
 */
export default function SatisfactionStepContext({
  agencies = [],
  agenciesLoading = false,
  selectedAgencyId,
  onSelectAgencyId,
  services = [],
  servicesLoading = false,
  selectedPrestationId,
  onSelectPrestation,
  onNext,
  theme,
  hideActions = false,
}) {
  const primaryColor = theme?.colors?.primary || '#008056';

  const currentAgency = useMemo(
    () => agencies.find((a) => String(a.id) === String(selectedAgencyId)) || null,
    [agencies, selectedAgencyId]
  );

  const canContinue = Boolean(selectedAgencyId && selectedPrestationId);

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-200">
      {/* ── 1. SÉLECTION DE L'AGENCE ── */}
      <div className="space-y-1.5">
        <SearchSelect
          id="sat-agency-select"
          label="1. Sélectionnez votre agence bancaire"
          placeholder={agenciesLoading ? 'Chargement des agences…' : 'Sélectionner une agence…'}
          options={agencies}
          valueKey="id"
          labelKey="name"
          renderLabel={(a) => (a.commune ? `${a.name} — ${a.commune}` : a.name)}
          value={currentAgency?.id ?? null}
          onChange={(id) => id !== null && onSelectAgencyId(id)}
          disabled={agenciesLoading}
        />

        {currentAgency && (
          <div className="flex items-center gap-3 text-[11px] text-slate-500 px-1 pt-0.5 flex-wrap">
            {currentAgency.commune && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{currentAgency.commune}</span>
              </span>
            )}
            {currentAgency.phone && (
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{currentAgency.phone}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── 2. VUE OPÉRATIONS (STYLE BORNE / GRILLE 4x2 AVEC CHEVRONS) ── */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
            2. Choisissez l'opération concernée
          </label>
          <span className="text-[11px] text-slate-400">
            Une seule touche pour choisir
          </span>
        </div>

        {servicesLoading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-slate-500" />
            <span className="text-xs font-medium">Chargement des opérations de l'agence…</span>
          </div>
        )}

        {!selectedAgencyId && !servicesLoading && (
          <div className="p-6 text-center rounded-2xl bg-white border border-dashed border-slate-200 text-slate-400 text-xs">
            Sélectionnez une agence ci-dessus pour afficher les opérations disponibles.
          </div>
        )}

        {selectedAgencyId && !servicesLoading && services.length === 0 && (
          <div className="p-6 text-center rounded-2xl bg-white border border-slate-200 text-slate-500 text-xs">
            Aucun service disponible pour cette agence actuellement.
          </div>
        )}

        {!servicesLoading && services.length > 0 && (
          <div className="space-y-3.5">
            {services.map((serviceGroup) => {
              const prestations = serviceGroup.prestations || [];
              if (prestations.length === 0) return null;

              return (
                <ServicePrestationsPagedGrid
                  key={serviceGroup.id}
                  serviceGroup={serviceGroup}
                  prestations={prestations}
                  selectedPrestationId={selectedPrestationId}
                  onSelectPrestation={onSelectPrestation}
                  primaryColor={primaryColor}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Boutons locaux si hideActions=false */}
      {!hideActions && (
        <div className="pt-2">
          <Button
            type="button"
            size="lg"
            variant="primary"
            primaryColor={primaryColor}
            iconEnd={ArrowRight}
            onClick={onNext}
            disabled={!canContinue}
            className="w-full min-h-[50px] font-bold text-sm sm:text-base cursor-pointer"
          >
            Continuer
          </Button>
        </div>
      )}
    </div>
  );
}

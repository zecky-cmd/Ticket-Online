import { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Check,
  CreditCard,
  Landmark,
  Briefcase,
  FileText,
  Loader2,
  UserCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import SearchSelect from '../../../globalComponents/ui/SearchSelect';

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
 * Sous-composant : Grille de prestations paginée avec chevrons < et >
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

  // Si une prestation est déjà sélectionnée, aller automatiquement sur sa page
  useEffect(() => {
    if (!selectedPrestationId) return;
    const index = prestations.findIndex((p) => p.id === selectedPrestationId);
    if (index !== -1) {
      setPage(Math.floor(index / PAGE_SIZE));
    }
  }, [selectedPrestationId, prestations]);

  // Prestations de la page courante (8 max)
  const visiblePrestations = useMemo(() => {
    const start = page * PAGE_SIZE;
    return prestations.slice(start, start + PAGE_SIZE);
  }, [prestations, page]);

  const ServiceIcon = getServiceFallbackIcon(serviceGroup.name, serviceGroup.serviceType);
  const hasPagination = totalPages > 1;

  return (
    <div className="rounded-2xl p-3 sm:p-3.5 bg-slate-50/70 border border-slate-200/70">
      {/* En-tête du service */}
      <div className="flex items-center gap-2 pb-2.5 mb-2 border-b border-slate-200/60">
        {serviceGroup.image ? (
          <img
            src={serviceGroup.image}
            alt=""
            className="w-4 h-4 object-contain shrink-0"
          />
        ) : (
          <ServiceIcon className="w-4 h-4 text-primary-600 shrink-0" />
        )}
        <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 tracking-tight">
          {serviceGroup.name}
        </h4>

        {/* Indicateur de page si pagination active */}
        {hasPagination && (
          <span className="text-[10px] font-bold text-slate-400 ml-1">
            (Page {page + 1}/{totalPages})
          </span>
        )}

        <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-500 border border-slate-200/60">
          {totalCount}
        </span>
      </div>

      {/* Zone centrale : Flèche Gauche < + Grille 4x2 + Flèche Droite > */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Chevron Gauche (actif seulement si page > 0) */}
        {hasPagination && (
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:border-transparent transition-all cursor-pointer shrink-0"
            title="Prestations précédentes"
            aria-label="Prestations précédentes"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        {/* Grille fixe : 4 colonnes, 2 lignes max (8 tuiles max) */}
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
                    ? 'bg-white border-2 text-slate-900 shadow-sm ring-2 ring-emerald-500/20'
                    : 'bg-white hover:bg-slate-100/80 border border-slate-200/70 text-slate-700'
                }`}
                style={{
                  borderColor: isSelected ? primaryColor : undefined,
                }}
              >
                {/* Coche en haut à droite si sélectionné */}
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
                  className={`w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 transition-colors ${
                    isSelected ? 'bg-emerald-50' : 'bg-slate-100 group-hover:bg-slate-200/70'
                  }`}
                >
                  {pres.image ? (
                    <img
                      src={pres.image}
                      alt=""
                      className="w-4 h-4 object-contain"
                    />
                  ) : (
                    <PresIcon
                      className="w-4 h-4"
                      style={{ color: isSelected ? primaryColor : '#475569' }}
                    />
                  )}
                </div>

                {/* Nom de la prestation */}
                <span
                  className={`text-xs font-bold tracking-tight line-clamp-2 ${
                    isSelected ? 'text-slate-950' : 'text-slate-800'
                  }`}
                >
                  {pres.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Chevron Droit (actif seulement si page < totalPages - 1) */}
        {hasPagination && (
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:border-transparent transition-all cursor-pointer shrink-0"
            title="Prestations suivantes"
            aria-label="Prestations suivantes"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Étape unifiée : Agence & Opération (Option A - Style Borne Physique)
 * 
 * - Grille fixe sur 4 colonnes et 2 lignes max (8 items/page)
 * - Chevrons < et > pour défiler les prestations excédentaires
 */
export default function StepAgencyPrestation({
  agencies = [],
  agenciesLoading = false,
  selectedAgencyId,
  onSelectAgencyId,
  services = [],
  servicesLoading = false,
  selectedPrestationId,
  onSelectPrestation,
  needsGestionnaire = false,
  gestionnaires = [],
  gestionnairesLoading = false,
  selectedGestionnaireId = 'auto',
  onSelectGestionnaireId,
  theme,
}) {
  const primaryColor = theme?.colors?.primary || '#008056';
  const currentAgency = useMemo(
    () => agencies.find((a) => String(a.id) === String(selectedAgencyId)) || null,
    [agencies, selectedAgencyId]
  );

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-200">
      {/* ── 1. SÉLECTION DE L'AGENCE ── */}
      <div className="space-y-1.5">
        <SearchSelect
          id="agency-select-unified"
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

        {/* Rappel discret de l'agence */}
        {currentAgency && (
          <div className="flex items-center gap-3 text-[11px] text-slate-500 px-1 pt-0.5 flex-wrap">
            {currentAgency.commune && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-primary-500 shrink-0" />
                <span>{currentAgency.commune}</span>
              </span>
            )}
            {currentAgency.phone && (
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-primary-500 shrink-0" />
                <span>{currentAgency.phone}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── 2. CATALOGUE DES SERVICES & PRESTATIONS (STYLE BORNE PAGINÉE) ── */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
            2. Choisissez votre opération
          </label>
          {services.length > 0 && !servicesLoading && (
            <span className="text-[10px] text-slate-400 font-medium">
              4 colonnes • 2 lignes max par page
            </span>
          )}
        </div>

        {/* État : Chargement */}
        {servicesLoading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
            <span className="text-xs font-medium">Chargement des opérations de l'agence…</span>
          </div>
        )}

        {/* État : Aucune agence sélectionnée */}
        {!selectedAgencyId && !servicesLoading && (
          <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-400 text-xs">
            Sélectionnez une agence ci-dessus pour afficher les opérations disponibles.
          </div>
        )}

        {/* État : Agence sans services */}
        {selectedAgencyId && !servicesLoading && services.length === 0 && (
          <div className="p-6 text-center rounded-2xl bg-slate-50 border border-slate-200 text-slate-500 text-xs">
            Aucun service disponible pour cette agence actuellement.
          </div>
        )}

        {/* Liste des groupes de services avec grille paginée */}
        {!servicesLoading && services.length > 0 && (
          <div className="space-y-4">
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

      {/* ── 3. CHOIX DU CONSEILLER (SI REQUIS) ── */}
      {needsGestionnaire && selectedPrestationId && (
        <div className="pt-2 animate-in fade-in-50 duration-200">
          <div className="p-3 rounded-xl bg-primary-50/40 border border-primary-200/60 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <UserCheck className="w-4 h-4 text-primary-600 shrink-0" />
              <span>Choix du Conseiller / Gestionnaire (Optionnel)</span>
            </div>

            <SearchSelect
              id="unified-gestionnaire-select"
              placeholder={
                gestionnairesLoading
                  ? 'Chargement des conseillers…'
                  : 'Sans préférence (premier disponible)'
              }
              options={gestionnaires}
              valueKey="id"
              labelKey="name"
              renderLabel={(g) =>
                g.isAuto ? 'Sans préférence (Premier gestionnaire disponible)' : `${g.name} (${g.role || 'Conseiller'})`
              }
              value={selectedGestionnaireId}
              onChange={(id) => onSelectGestionnaireId?.(id || 'auto')}
              disabled={gestionnairesLoading}
            />
          </div>
        </div>
      )}
    </div>
  );
}

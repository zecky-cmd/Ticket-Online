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
  User,
  Users,
  ChevronLeft,
  ChevronRight,
  Pencil,
} from 'lucide-react';
import SearchSelect from '../../../globalComponents/ui/SearchSelect';

/** 4 colonnes x 2 lignes = 8 prestations max par vue */
const PAGE_SIZE = 8;
/** 2 colonnes x 3 lignes = 6 gestionnaires max par page */
const GESTIONNAIRES_PAGE_SIZE = 6;

/** Icônes de secours selon le type de service ou le nom */
function getServiceFallbackIcon(name = '', type = '') {
  const n = name.toLowerCase();
  if (n.includes('caisse') || n.includes('guichet') || type === 'caisse') return CreditCard;
  if (n.includes('compte') || n.includes('client')) return Landmark;
  if (n.includes('credit') || n.includes('prêt') || n.includes('produit')) return Briefcase;
  return FileText;
}

/**
 * Grille de prestations paginée avec chevrons < et > (Option A)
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

  useEffect(() => {
    if (!selectedPrestationId) return;
    const index = prestations.findIndex((p) => p.id === selectedPrestationId);
    if (index !== -1) {
      setPage(Math.floor(index / PAGE_SIZE));
    }
  }, [selectedPrestationId, prestations]);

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

        {hasPagination && (
          <span className="text-[10px] font-bold text-slate-400 ml-1">
            (Page {page + 1}/{totalPages})
          </span>
        )}

        <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-500 border border-slate-200/60">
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
            className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-20 disabled:hover:bg-transparent transition-all cursor-pointer shrink-0"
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
                    ? 'bg-white border-2 text-slate-900 shadow-sm ring-2 ring-emerald-500/20'
                    : 'bg-white hover:bg-slate-100/80 border border-slate-200/70 text-slate-700'
                }`}
                style={{
                  borderColor: isSelected ? primaryColor : undefined,
                }}
              >
                {isSelected && (
                  <span
                    className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] shadow-xs"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}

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

        {hasPagination && (
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-20 disabled:hover:bg-transparent transition-all cursor-pointer shrink-0"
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
 * Vue Gestionnaires — Réplique exacte de la borne physique (Option 2)
 * 
 * - Grille de conseillers en 2 colonnes
 * - Grand bouton signature du bas : « SÉLECTION ALÉATOIRE »
 */
function GestionnairesBorneView({
  gestionnaires = [],
  gestionnairesLoading = false,
  selectedGestionnaireId = 'auto',
  onSelectGestionnaireId,
  onBackToPrestations,
  selectedPrestation,
  selectedService,
  primaryColor = '#008056',
}) {
  const [page, setPage] = useState(0);

  // Séparer l'option automatique des conseillers nominatifs
  const specificGestionnaires = useMemo(
    () => gestionnaires.filter((g) => !g.isAuto),
    [gestionnaires]
  );

  const totalPages = Math.ceil(specificGestionnaires.length / GESTIONNAIRES_PAGE_SIZE);
  const hasPagination = totalPages > 1;

  const visibleGestionnaires = useMemo(() => {
    const start = page * GESTIONNAIRES_PAGE_SIZE;
    return specificGestionnaires.slice(start, start + GESTIONNAIRES_PAGE_SIZE);
  }, [specificGestionnaires, page]);

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-200">
      {/* ── BANDEAU RÉCAPITULATIF REPLIÉ DE L'OPÉRATION ── */}
      <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
        <div className="flex items-center gap-2.5 truncate">
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0 shadow-xs"
            style={{ backgroundColor: primaryColor }}
          >
            ✓
          </span>
          <div className="truncate">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider truncate">
              Opération sélectionnée
            </span>
            <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
              {selectedPrestation?.name || 'Opération'}{' '}
              <span className="text-slate-500 font-normal">
                ({selectedService?.name || 'Service'})
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToPrestations}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100/60 text-emerald-800 border border-emerald-300/70 text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-2xs"
        >
          <Pencil className="w-3 h-3 text-emerald-600" />
          <span>Modifier</span>
        </button>
      </div>

      {/* ── TITRE FAÇON BORNE PHYSIQUE ── */}
      <div className="text-center pt-1">
        <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
          Veuillez choisir un gestionnaire
        </h3>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Sélectionnez un conseiller dédié ou optez pour le premier disponible.
        </p>
      </div>

      {/* ── CHARGEMENT ── */}
      {gestionnairesLoading && (
        <div className="flex flex-col items-center justify-center py-10 gap-2.5 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
          <span className="text-xs font-medium">Chargement des conseillers disponibles…</span>
        </div>
      )}

      {/* ── GRILLE DE CONSEILLERS EN 2 COLONNES (STYLE BORNE) ── */}
      {!gestionnairesLoading && (
        <div className="space-y-3">
          {specificGestionnaires.length > 0 ? (
            <div className="flex items-center gap-1 sm:gap-2">
              {hasPagination && (
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="p-1 rounded-xl text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer transition-colors shrink-0"
                  aria-label="Précédent"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <div className="flex-1 grid grid-cols-2 gap-2.5">
                {visibleGestionnaires.map((g) => {
                  const isSelected = String(selectedGestionnaireId) === String(g.id);

                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onSelectGestionnaireId(g.id)}
                      className={`flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl text-left transition-all cursor-pointer select-none shadow-2xs relative group min-h-[56px] ${
                        isSelected
                          ? 'bg-white border-2 text-slate-900 shadow-sm ring-2 ring-emerald-500/20'
                          : 'bg-emerald-50/50 hover:bg-emerald-100/60 border border-emerald-200/70 text-slate-800'
                      }`}
                      style={{
                        borderColor: isSelected ? primaryColor : undefined,
                      }}
                    >
                      {/* Avatar ou icône conseiller */}
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                          isSelected ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-800 border border-emerald-200/80'
                        }`}
                      >
                        {g.pic ? (
                          <img src={g.pic} alt="" className="w-full h-full rounded-xl object-cover" />
                        ) : (
                          <User className="w-4 h-4" />
                        )}
                      </div>

                      <div className="flex-1 truncate">
                        <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          {g.name}
                        </p>
                        {g.role && (
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">
                            {g.role}
                          </p>
                        )}
                      </div>

                      {isSelected && (
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] shadow-xs shrink-0"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {hasPagination && (
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="p-1 rounded-xl text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer transition-colors shrink-0"
                  aria-label="Suivant"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-center text-slate-500 py-3 bg-slate-50 rounded-xl border border-slate-200/70">
              Aucun conseiller individuel nommé. La sélection automatique prendra en charge votre passage.
            </p>
          )}

          {/* ── GRAND BOUTON SIGNATURE : SÉLECTION ALÉATOIRE (BORNE PHYSIQUE) ── */}
          <button
            type="button"
            onClick={() => onSelectGestionnaireId('auto')}
            className={`w-full py-3.5 px-4 rounded-2xl text-center font-black tracking-wider uppercase text-xs sm:text-sm transition-all cursor-pointer shadow-xs select-none flex items-center justify-center gap-2 ${
              selectedGestionnaireId === 'auto'
                ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-500/20'
                : 'bg-emerald-100/70 hover:bg-emerald-200/80 text-emerald-900 border border-emerald-300/80'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>SÉLECTION ALÉATOIRE (Premier gestionnaire disponible)</span>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Étape unifiée : Agence & Opération
 * - Style Borne Physique pour les prestations (4 colonnes x 2 lignes paginées)
 * - Repli automatique in-place pour le choix des gestionnaires (Option 2 validée)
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
  const [isViewingGestionnaires, setIsViewingGestionnaires] = useState(false);

  const currentAgency = useMemo(
    () => agencies.find((a) => String(a.id) === String(selectedAgencyId)) || null,
    [agencies, selectedAgencyId]
  );

  // Retrouver la prestation et le service actuellement sélectionnés
  const { currentPrestation, currentService } = useMemo(() => {
    if (!selectedPrestationId) return { currentPrestation: null, currentService: null };
    for (const s of services) {
      const p = (s.prestations || []).find((pres) => pres.id === selectedPrestationId);
      if (p) return { currentPrestation: p, currentService: s };
    }
    return { currentPrestation: null, currentService: null };
  }, [services, selectedPrestationId]);

  // Si l'agence change, réinitialiser la vue gestionnaires
  useEffect(() => {
    setIsViewingGestionnaires(false);
  }, [selectedAgencyId]);

  // Clic sur une prestation : si besoin de gestionnaire, basculer automatiquement sur la vue gestionnaires
  const handlePrestationClick = (pres, serviceGroup) => {
    onSelectPrestation(pres, serviceGroup);
    if (pres.serviceType === 'gestionnaire') {
      setIsViewingGestionnaires(true);
    } else {
      setIsViewingGestionnaires(false);
    }
  };

  const showGestionnairesSection = isViewingGestionnaires && needsGestionnaire && selectedPrestationId;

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

      {/* ── 2. CAS A : VUE GESTIONNAIRE ACTIVÉE (OPÉRATIONS REPLIÉES IN-PLACE) ── */}
      {showGestionnairesSection ? (
        <div className="pt-2 border-t border-slate-100">
          <GestionnairesBorneView
            gestionnaires={gestionnaires}
            gestionnairesLoading={gestionnairesLoading}
            selectedGestionnaireId={selectedGestionnaireId}
            onSelectGestionnaireId={onSelectGestionnaireId}
            onBackToPrestations={() => setIsViewingGestionnaires(false)}
            selectedPrestation={currentPrestation}
            selectedService={currentService}
            primaryColor={primaryColor}
          />
        </div>
      ) : (
        /* ── 2. CAS B : VUE OPÉRATIONS NORMALE (GRILLE 4x2 AVEC CHEVRONS) ── */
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

          {servicesLoading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
              <span className="text-xs font-medium">Chargement des opérations de l'agence…</span>
            </div>
          )}

          {!selectedAgencyId && !servicesLoading && (
            <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-400 text-xs">
              Sélectionnez une agence ci-dessus pour afficher les opérations disponibles.
            </div>
          )}

          {selectedAgencyId && !servicesLoading && services.length === 0 && (
            <div className="p-6 text-center rounded-2xl bg-slate-50 border border-slate-200 text-slate-500 text-xs">
              Aucun service disponible pour cette agence actuellement.
            </div>
          )}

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
                    onSelectPrestation={handlePrestationClick}
                    primaryColor={primaryColor}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

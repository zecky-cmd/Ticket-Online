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
/** 4 colonnes x 2 lignes = 8 gestionnaires max par page */
const GESTIONNAIRES_PAGE_SIZE = 8;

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
                  className={`w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 transition-colors ${
                    isSelected ? 'bg-emerald-100/70 text-emerald-700' : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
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
 * Vue Gestionnaires — Style Raffiné & Corporate (Sans overdose de vert)
 * 
 * - Cartes blanches épurées avec bordures fines (Image 2)
 * - État actif net avec coche de validation
 * - Bouton « Sélection aléatoire » élégant et sobre
 */
function GestionnairesBorneView({
  gestionnaires = [],
  gestionnairesLoading = false,
  selectedGestionnaireId = null,
  onSelectGestionnaireId,
  onBackToPrestations,
  selectedPrestation,
  selectedService,
  primaryColor = '#008056',
}) {
  const [page, setPage] = useState(0);

  // Intégration de l'option « Sans préférence » directement en 1ère tuile de la grille
  const allGestionnaires = useMemo(() => {
    return [
      {
        id: 'auto',
        name: 'Sans préférence',
        role: 'Tous les conseillers',
        isAuto: true,
      },
      ...gestionnaires.filter((g) => !g.isAuto && g.id !== 'auto'),
    ];
  }, [gestionnaires]);

  const totalPages = Math.ceil(allGestionnaires.length / GESTIONNAIRES_PAGE_SIZE);
  const hasPagination = totalPages > 1;

  const visibleGestionnaires = useMemo(() => {
    const start = page * GESTIONNAIRES_PAGE_SIZE;
    return allGestionnaires.slice(start, start + GESTIONNAIRES_PAGE_SIZE);
  }, [allGestionnaires, page]);

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-200">
      {/* ── 1. BANDEAU RÉCAPITULATIF REPLIÉ (SOBRE & DISCRET) ── */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
        <div className="flex items-center gap-3 truncate">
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
              <span className="text-slate-400 font-normal">
                • {selectedService?.name || 'Service'}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToPrestations}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-2xs"
        >
          <Pencil className="w-3 h-3 text-slate-500" />
          <span>Modifier</span>
        </button>
      </div>

      {/* ── 2. TITRE ÉPURÉ ── */}
      <div className="text-center pt-0.5">
        <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
          Veuillez choisir un gestionnaire
          {hasPagination && (
            <span className="text-xs font-semibold text-slate-400 ml-2">
              (Page {page + 1}/{totalPages})
            </span>
          )}
        </h3>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Sélectionnez un conseiller dédié ou optez pour « Sans préférence ».
        </p>
      </div>

      {/* ── CHARGEMENT ── */}
      {gestionnairesLoading && (
        <div className="flex flex-col items-center justify-center py-10 gap-2.5 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-slate-600" />
          <span className="text-xs font-medium">Chargement des conseillers disponibles…</span>
        </div>
      )}

      {/* ── 3. GRILLE UNIFIÉE 4 COLONNES (PREMIER DISPONIBLE + CONSEILLERS) ── */}
      {!gestionnairesLoading && (
        <div className="space-y-3">
          <div className="flex items-center gap-1 sm:gap-2">
            {hasPagination && (
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 disabled:hover:bg-transparent cursor-pointer transition-colors shrink-0"
                aria-label="Précédent"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}

            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
              {visibleGestionnaires.map((g) => {
                const isSelected = Boolean(selectedGestionnaireId) && String(selectedGestionnaireId) === String(g.id);

                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onSelectGestionnaireId(g.id)}
                    className={`flex items-center gap-2.5 p-2 sm:p-2.5 rounded-xl text-left transition-all cursor-pointer select-none shadow-2xs relative group min-h-[58px] ${
                      isSelected
                        ? 'bg-slate-50 border-2 text-slate-900 shadow-sm ring-2 ring-emerald-500/15'
                        : 'bg-white hover:bg-slate-50/80 hover:border-slate-300 border border-slate-200/90 text-slate-800'
                    }`}
                    style={{
                      borderColor: isSelected ? primaryColor : undefined,
                    }}
                  >
                    {/* Avatar ou icône */}
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                      }`}
                    >
                      {g.isAuto ? (
                        <Users className="w-4 h-4" />
                      ) : g.pic ? (
                        <img src={g.pic} alt="" className="w-full h-full rounded-lg object-cover" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pr-3">
                      <p className={`text-xs tracking-tight truncate ${isSelected ? 'font-black text-slate-950' : 'font-bold text-slate-900'}`}>
                        {g.name}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5 font-normal">
                        {g.role || 'Conseiller clientèle'}
                      </p>
                    </div>

                    {/* Coche discrète en haut à droite */}
                    {isSelected && (
                      <span
                        className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] shadow-xs shrink-0"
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
                className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 disabled:hover:bg-transparent cursor-pointer transition-colors shrink-0"
                aria-label="Suivant"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Étape unifiée : Agence & Opération
 * - Style épuré, corporate et haut de gamme
 * - Remplacement des fonds verts par des cartes blanches et contrastes fins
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
  selectedGestionnaireId = null,
  onSelectGestionnaireId,
  theme,
}) {
  const primaryColor = theme?.colors?.primary || '#008056';
  const [isViewingGestionnaires, setIsViewingGestionnaires] = useState(false);

  const currentAgency = useMemo(
    () => agencies.find((a) => String(a.id) === String(selectedAgencyId)) || null,
    [agencies, selectedAgencyId]
  );

  const { currentPrestation, currentService } = useMemo(() => {
    if (!selectedPrestationId) return { currentPrestation: null, currentService: null };
    for (const s of services) {
      const p = (s.prestations || []).find((pres) => pres.id === selectedPrestationId);
      if (p) return { currentPrestation: p, currentService: s };
    }
    return { currentPrestation: null, currentService: null };
  }, [services, selectedPrestationId]);

  useEffect(() => {
    setIsViewingGestionnaires(false);
  }, [selectedAgencyId]);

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

      {/* ── 2. CAS A : VUE GESTIONNAIRES ÉPURÉE (SANS OVERDOSE DE VERT) ── */}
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
        /* ── 2. CAS B : VUE OPÉRATIONS (STYLE BLANC CORPORATE) ── */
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

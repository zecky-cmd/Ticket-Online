import { useState, useMemo } from 'react';
import {
  Check,
  Loader2,
  User,
  Users,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Clock,
} from 'lucide-react';
import AgencyPicker from '../../../components/AgencyPicker';
import ServicePrestationsPagedGrid from '../../../components/ServicePrestationsPagedGrid';
import { DEFAULT_PRIMARY_COLOR } from '../../../theme/themes';

/** 4 colonnes x 2 lignes = 8 gestionnaires max par page */
const GESTIONNAIRES_PAGE_SIZE = 8;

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
  primaryColor = DEFAULT_PRIMARY_COLOR,
}) {
  const [page, setPage] = useState(0);

  // Intégration de l'option « Sans préférence » directement en 1ère tuile de la grille
  const allGestionnaires = useMemo(() => {
    return [
      {
        utiId: null,
        usrId: '',
        managerToken: '',
        utiFirstLastname: 'Sans préférence',
        rolLibelle: 'Affectation automatique',
        typeRoleLibelle: '',
        agrTypeLibelle: '',
        utiPic: null,
        fileAttente: null,
        isAuto: true,
      },
      ...gestionnaires.filter((g) => !g.isAuto),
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
              {selectedPrestation?.presName || 'Opération'}{' '}
              <span className="text-slate-400 font-normal">
                • {selectedService?.serName || 'Service'}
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
                const selectionId = g.isAuto ? 'auto' : g.managerToken;
                const isSelected = Boolean(selectedGestionnaireId) && String(selectedGestionnaireId) === String(selectionId);

                return (
                  <button
                    key={selectionId}
                    type="button"
                    onClick={() => onSelectGestionnaireId(selectionId)}
                    className={`flex items-center gap-2.5 p-2 sm:p-2.5 rounded-xl text-left transition-all cursor-pointer select-none shadow-2xs relative group min-h-[64px] ${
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
                      ) : g.utiPic ? (
                        <img src={g.utiPic} alt="" className="w-full h-full rounded-lg object-cover" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pr-3">
                      <p className={`text-xs tracking-tight truncate ${isSelected ? 'font-black text-slate-950' : 'font-bold text-slate-900'}`}>
                        {g.utiFirstLastname}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5 font-normal">
                        {g.rolLibelle || 'Conseiller clientèle'}
                      </p>

                      {/* Indicateur de file d'attente globale */}
                      {!g.isAuto && g.fileAttente?.nombrePersonnes != null && (
                        <div className="flex items-center gap-1.5 mt-1 text-[10px] font-semibold">
                          <span className="flex items-center gap-0.5 text-slate-700 font-bold">
                            <Users className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                            {g.fileAttente.nombrePersonnes} <span className="font-normal text-slate-400">att.</span>
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="flex items-center gap-0.5 text-slate-600">
                            <Clock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                            {g.fileAttente.tempsAttenteGlobalMinutes ?? '—'} min
                          </span>
                        </div>
                      )}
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
  const primaryColor = theme?.colors?.primary || DEFAULT_PRIMARY_COLOR;
  const [isViewingGestionnaires, setIsViewingGestionnaires] = useState(false);

  // Ferme la vue gestionnaires quand l'agence change (ajustement pendant le rendu)
  const [viewingAgencyId, setViewingAgencyId] = useState(selectedAgencyId);
  if (viewingAgencyId !== selectedAgencyId) {
    setViewingAgencyId(selectedAgencyId);
    setIsViewingGestionnaires(false);
  }

  const { currentPrestation, currentService } = (() => {
    if (!selectedPrestationId) return { currentPrestation: null, currentService: null };
    for (const s of services) {
      const p = (s.prestations || []).find((pres) => pres.presId === selectedPrestationId);
      if (p) return { currentPrestation: p, currentService: s };
    }
    return { currentPrestation: null, currentService: null };
  })();

  const handlePrestationClick = (pres, serviceGroup) => {
    onSelectPrestation(pres, serviceGroup);
    if (pres.presType === 'gestionnaire') {
      setIsViewingGestionnaires(true);
    } else {
      setIsViewingGestionnaires(false);
    }
  };

  const showGestionnairesSection = isViewingGestionnaires && needsGestionnaire && selectedPrestationId;

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-200">
      {/* ── 1. SÉLECTION DE L'AGENCE ── */}
      <AgencyPicker
        id="agency-select-unified"
        agencies={agencies}
        agenciesLoading={agenciesLoading}
        selectedAgencyId={selectedAgencyId}
        onSelectAgencyId={onSelectAgencyId}
      />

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
                    key={serviceGroup.serId}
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

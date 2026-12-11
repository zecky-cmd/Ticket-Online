import { Loader2, ArrowRight } from 'lucide-react';
import AgencyPicker from '../../../components/AgencyPicker';
import ServicePrestationsPagedGrid from '../../../components/ServicePrestationsPagedGrid';
import StepActions from '../../../components/StepActions';
import { DEFAULT_PRIMARY_COLOR } from '../../../theme/themes';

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
  const primaryColor = theme?.colors?.primary || DEFAULT_PRIMARY_COLOR;

  const canContinue = Boolean(selectedAgencyId && selectedPrestationId);

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-200">
      {/* ── 1. SÉLECTION DE L'AGENCE ── */}
      <AgencyPicker
        id="sat-agency-select"
        agencies={agencies}
        agenciesLoading={agenciesLoading}
        selectedAgencyId={selectedAgencyId}
        onSelectAgencyId={onSelectAgencyId}
      />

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
                  key={serviceGroup.serId}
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
          <StepActions
            onNext={onNext}
            nextIcon={ArrowRight}
            isNextDisabled={!canContinue}
            primaryColor={primaryColor}
          />
        </div>
      )}
    </div>
  );
}

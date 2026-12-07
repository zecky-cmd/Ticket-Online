import SectionCard from '../../../layout/SectionCard';
import HomeAgencyStatsCard from './HomeAgencyStatsCard';
import HomeMiniMap from './HomeMiniMap';
import { DEFAULT_PRIMARY_COLOR } from '../../../theme/themes';

/**
 * Section Fluidité en Temps Réel
 *
 * Conteneur invisible (`SectionCard variant="plain" columns={2}`) gardant uniquement
 * les 2 colonnes séparées côte à côte sur desktop :
 * - Colonne 1 : Carte statistique temps réel (`HomeAgencyStatsCard`)
 * - Colonne 2 : Mini-carte géographique interactive (`HomeMiniMap`)
 */
export default function HomeFluiditySection({
  agencies = [],
  agenciesLoading = false,
  selectedAgency,
  onSelectAgency,
  onOpenMap,
  onOpenTicket,
  onOpenSatisfaction,
  primaryColor = DEFAULT_PRIMARY_COLOR,
}) {
  // Agence active : celle sélectionnée ou la première de la liste (aucune donnée simulée)
  const activeAgency = selectedAgency || agencies[0] || null;

  return (
    <SectionCard variant="plain" columns={2}>
      {/* ── Colonne 1 : Statistiques de l'agence ── */}
      <HomeAgencyStatsCard
        agency={activeAgency}
        loading={agenciesLoading}
        onOpenMap={onOpenMap}
      />

      {/* ── Colonne 2 : Mini-Carte Interactive ── */}
      <div className="min-h-[320px] sm:min-h-[380px] lg:min-h-full">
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
    </SectionCard>
  );
}

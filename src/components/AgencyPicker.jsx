import { useMemo } from 'react';
import { MapPin, Phone } from 'lucide-react';
import SearchSelect from './SearchSelect';

/**
 * Bloc de sélection d'agence partagé entre les parcours Ticket et Satisfaction :
 * dropdown recherchable + badges commune / téléphone de l'agence active.
 *
 * Libellé affiché dans le select : « Nom agence - adresse/localisation - ville »
 * (`str_ageville` est l'unique champ ville du contrat agencesLive).
 *
 * @param {Object} props
 * @param {string} props.id - Identifiant DOM unique du select
 * @param {Array} [props.agencies]
 * @param {boolean} [props.agenciesLoading]
 * @param {string|null} props.selectedAgencyId
 * @param {(id: string) => void} props.onSelectAgencyId
 * @param {string} [props.label]
 */

/** Construit le libellé « Nom agence - adresse/localisation - ville » (sans doublons). */
function formatAgencyLabel(agency) {
  const seen = new Set();
  const parts = [agency?.ageDescription, agency?.ageLocalisation, agency?.ageVille]
    .map((value) => String(value ?? '').trim())
    .filter((value) => {
      if (!value) return false;
      const key = value.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return parts.join(' - ');
}

export default function AgencyPicker({
  id,
  agencies = [],
  agenciesLoading = false,
  selectedAgencyId,
  onSelectAgencyId,
  label = "1. Sélectionnez votre agence bancaire",
}) {
  const currentAgency = useMemo(
    () => agencies.find((a) => String(a.ageId) === String(selectedAgencyId)) || null,
    [agencies, selectedAgencyId]
  );

  return (
    <div className="space-y-1.5">
      <SearchSelect
        id={id}
        label={label}
        placeholder={agenciesLoading ? 'Chargement des agences…' : 'Sélectionner une agence…'}
        options={agencies}
        valueKey="ageId"
        labelKey="ageDescription"
        renderLabel={formatAgencyLabel}
        value={currentAgency?.ageId ?? null}
        onChange={(value) => value !== null && onSelectAgencyId(value)}
        disabled={agenciesLoading}
      />

      {currentAgency && (
        <div className="flex items-center gap-3 text-[11px] text-slate-500 px-1 pt-0.5 flex-wrap">
          {currentAgency.ageVille && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span>{currentAgency.ageVille}</span>
            </span>
          )}
          {currentAgency.agePhone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
              <span>{currentAgency.agePhone}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

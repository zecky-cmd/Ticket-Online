import { useMemo } from 'react';
import { MapPin, Phone } from 'lucide-react';
import SearchSelect from './ui/SearchSelect';

/**
 * Bloc de sélection d'agence partagé entre les parcours Ticket et Satisfaction :
 * dropdown recherchable + badges commune / téléphone de l'agence active.
 *
 * @param {Object} props
 * @param {string} props.id - Identifiant DOM unique du select
 * @param {Array} [props.agencies]
 * @param {boolean} [props.agenciesLoading]
 * @param {string|null} props.selectedAgencyId
 * @param {(id: string) => void} props.onSelectAgencyId
 * @param {string} [props.label]
 */
export default function AgencyPicker({
  id,
  agencies = [],
  agenciesLoading = false,
  selectedAgencyId,
  onSelectAgencyId,
  label = "1. Sélectionnez votre agence bancaire",
}) {
  const currentAgency = useMemo(
    () => agencies.find((a) => String(a.id) === String(selectedAgencyId)) || null,
    [agencies, selectedAgencyId]
  );

  return (
    <div className="space-y-1.5">
      <SearchSelect
        id={id}
        label={label}
        placeholder={agenciesLoading ? 'Chargement des agences…' : 'Sélectionner une agence…'}
        options={agencies}
        valueKey="id"
        labelKey="name"
        renderLabel={(a) => (a.commune ? `${a.name} — ${a.commune}` : a.name)}
        value={currentAgency?.id ?? null}
        onChange={(value) => value !== null && onSelectAgencyId(value)}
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
  );
}

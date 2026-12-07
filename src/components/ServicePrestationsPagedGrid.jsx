import { useState, useMemo } from 'react';
import { Check, CreditCard, Landmark, Briefcase, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/** 4 colonnes x 2 lignes = 8 prestations max par vue */
const PRESTATIONS_PAGE_SIZE = 8;

/** Icône de secours selon le type de service ou le nom */
function ServiceFallbackGlyph({ name = '', type = '', className = '' }) {
  const n = name.toLowerCase();
  if (n.includes('caisse') || n.includes('guichet') || type === 'caisse') {
    return <CreditCard className={className} />;
  }
  if (n.includes('compte') || n.includes('client')) {
    return <Landmark className={className} />;
  }
  if (n.includes('credit') || n.includes('prêt') || n.includes('produit')) {
    return <Briefcase className={className} />;
  }
  return <FileText className={className} />;
}

/**
 * Grille de prestations paginée avec chevrons < et > (Style Sobre & Moderne)
 * 4 colonnes x 2 lignes max par page (8 tuiles max)
 *
 * @param {Object} props
 * @param {any} props.serviceGroup - Groupe service (name, image, serviceType)
 * @param {Array} [props.prestations] - Prestations à afficher
 * @param {string|null} props.selectedPrestationId
 * @param {(pres: any, serviceGroup: any) => void} props.onSelectPrestation
 * @param {string} [props.primaryColor]
 */
export default function ServicePrestationsPagedGrid({
  serviceGroup,
  prestations = [],
  selectedPrestationId,
  onSelectPrestation,
  primaryColor = DEFAULT_PRIMARY_COLOR,
}) {
  const [page, setPage] = useState(0);

  // Re-positionne la page quand la prestation sélectionnée provient d'une autre page
  const [lastSelection, setLastSelection] = useState(selectedPrestationId);
  if (lastSelection !== selectedPrestationId) {
    setLastSelection(selectedPrestationId);
    if (selectedPrestationId) {
      const index = prestations.findIndex((p) => p.id === selectedPrestationId);
      if (index !== -1) {
        setPage(Math.floor(index / PRESTATIONS_PAGE_SIZE));
      }
    }
  }

  const totalCount = prestations.length;
  const totalPages = Math.ceil(totalCount / PRESTATIONS_PAGE_SIZE);
  const hasPagination = totalPages > 1;

  const visiblePrestations = useMemo(() => {
    const start = page * PRESTATIONS_PAGE_SIZE;
    return prestations.slice(start, start + PRESTATIONS_PAGE_SIZE);
  }, [prestations, page]);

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
            <ServiceFallbackGlyph
              name={serviceGroup.name}
              type={serviceGroup.serviceType}
              className="w-3.5 h-3.5"
            />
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
                    <ServiceFallbackGlyph
                      name={pres.name}
                      type={pres.serviceType}
                      className="w-4 h-4"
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

/**
 * Composant conteneur de section réutilisable — Architecture modulaire S2Q
 *
 * Représente un bloc structurel de la page d'accueil :
 * - En mode `'card'` (défaut) : carte blanche arrondie prête à accueillir librement
 *   tout nouveau contenu enfant (`children`), avec en-tête optionnel.
 * - En mode `'plain'` : conteneur invisible gérant uniquement l'espacement vertical
 *   et la grille multi-colonnes (ex: section Fluidité avec ses 2 colonnes séparées).
 *
 * Bonne pratique : si aucun contenu (`children`) ni `title` n'est fourni,
 * le composant retourne `null` afin de ne jamais afficher de bloc vide.
 *
 * @example
 * <SectionCard title="Informations complémentaires" subtitle="Nos services en ligne">
 *   <p>Contenu libre ajouté à l'intérieur...</p>
 * </SectionCard>
 *
 * @param {Object} props
 * @param {import('react').ReactNode} [props.children] - Contenu affiché à l'intérieur de la section
 * @param {string} [props.title] - Titre optionnel de la section
 * @param {string} [props.subtitle] - Sous-titre optionnel sous le titre
 * @param {import('react').ReactNode} [props.headerRight] - Élément optionnel aligné à droite du titre
 * @param {'card'|'plain'} [props.variant='card'] - 'card' = carte blanche visible, 'plain' = conteneur invisible
 * @param {1|2|3} [props.columns=1] - Disposition en grille (1, 2 ou 3 colonnes sur desktop)
 * @param {boolean} [props.spacing=true] - Applique l'espacement vertical standard entre sections
 * @param {string} [props.className=''] - Classes CSS additionnelles sur la balise <section>
 * @param {string} [props.contentClassName=''] - Classes CSS additionnelles sur le conteneur interne
 */
const GRID_CLASSES = {
  1: '',
  2: 'grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch',
  3: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch',
};

export default function SectionCard({
  children,
  title = '',
  subtitle = '',
  headerRight = null,
  variant = 'card',
  columns = 1,
  spacing = true,
  className = '',
  contentClassName = '',
}) {
  if (!children && !title) return null;

  const isCard = variant === 'card';
  const spacingClass = spacing ? 'mt-8 sm:mt-12' : '';
  const surfaceClass = isCard
    ? 'bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-slate-200/80'
    : '';
  const gridClass = GRID_CLASSES[columns] || '';
  const hasHeader = Boolean(title || subtitle || headerRight);

  return (
    <section className={`${spacingClass} ${surfaceClass} ${className}`.trim()}>
      {hasHeader && (
        <div className="flex items-start justify-between gap-4 flex-wrap mb-4 sm:mb-5">
          <div className="min-w-0">
            {title && (
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}

      <div className={`${gridClass} ${contentClassName}`.trim()}>
        {children}
      </div>
    </section>
  );
}

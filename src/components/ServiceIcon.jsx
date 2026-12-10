import { useState } from 'react';
import { FileText, LayoutGrid } from 'lucide-react';

/**
 * Icône par défaut, distincte selon le type d'élément :
 * - service    → grille (catégorie de services)
 * - prestation → document (opération)
 * Le nom des services/prestations n'est volontairement pas utilisé : il n'est
 * pas connu à l'avance et ne doit pas influencer l'affichage.
 */
function DefaultGlyph({ kind, className }) {
  if (kind === 'service') {
    return <LayoutGrid className={className} aria-hidden="true" />;
  }
  return <FileText className={className} aria-hidden="true" />;
}

/**
 * Icône d'un service ou d'une prestation.
 * Affiche l'image fournie par l'API si elle existe et se charge correctement ;
 * sinon retombe sur l'icône par défaut correspondante (y compris si l'URL est cassée).
 *
 * @param {Object} props
 * @param {string|null} [props.image] - URL de l'image renvoyée par l'API
 * @param {'service'|'prestation'} [props.kind] - Type d'élément affiché
 * @param {string} [props.className] - Classes de taille/couleur appliquées à l'image et à l'icône
 */
export default function ServiceIcon({ image = null, kind = 'prestation', className = '' }) {
  // Mémorise l'URL qui a échoué : une nouvelle URL valide réaffiche l'image.
  const [failedImage, setFailedImage] = useState(null);
  const showImage = Boolean(image) && failedImage !== image;

  if (showImage) {
    return (
      <img
        src={image}
        alt=""
        className={`${className} object-contain`}
        draggable={false}
        onError={() => setFailedImage(image)}
      />
    );
  }

  return <DefaultGlyph kind={kind} className={className} />;
}

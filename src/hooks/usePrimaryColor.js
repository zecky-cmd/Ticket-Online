import { useSelector } from 'react-redux';
import { DEFAULT_PRIMARY_COLOR } from '../theme/themes';

/**
 * Couleur primaire active du thème (synchronisée avec la couleur société).
 * Repli sur la couleur officielle du template si le thème n'est pas chargé.
 *
 * Pour une couleur déjà reçue en prop, garder la prop et utiliser
 * DEFAULT_PRIMARY_COLOR comme valeur par défaut.
 */
export default function usePrimaryColor() {
  const theme = useSelector((state) => state.theme?.theme);
  return theme?.colors?.primary || DEFAULT_PRIMARY_COLOR;
}

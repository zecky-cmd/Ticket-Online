/**
 * Helpers de normalisation des réponses Axios S2Q.
 * Le backend enveloppe les payloads sous `data` (ex: { data: [...] }).
 */

/**
 * Extrait le payload utile d'une réponse Axios :
 * `response.data.data` si présent, sinon `response.data`, sinon `null`.
 * @param {any} response - Réponse Axios
 * @returns {any}
 */
export function extractData(response) {
  const d = response?.data;
  if (d && typeof d === 'object' && !Array.isArray(d) && 'data' in d && d.data != null) {
    return d.data;
  }
  return d ?? null;
}

/**
 * Retourne TOUJOURS un tableau depuis une réponse S2Q.
 * Un objet unique est automatiquement wrappé dans un tableau.
 * @param {any} response - Réponse Axios
 * @returns {Array}
 */
export function extractList(response) {
  const d = extractData(response);
  if (Array.isArray(d)) return d;
  if (d != null) return [d];
  return [];
}

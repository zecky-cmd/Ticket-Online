
# TICKET TECHNIQUE — Création d'une bibliothèque React réutilisable pour les guides interactifs avec Driver.js

## 1. Contexte

Dans le projet actuel, un hook React personnalisé nommé `useUserGuide` a été développé pour gérer le guide interactif de prise en main du portail web à l'aide de la bibliothèque Driver.js.

Ce hook assure plusieurs responsabilités :
- Initialisation et configuration de Driver.js.
- Gestion du cycle de vie de l'instance Driver.js.
- Définition et gestion des étapes du guide.
- Détection des éléments DOM visibles.
- Attente de l'apparition des éléments dans le DOM.
- Gestion des transitions entre les étapes.
- Coordination avec les modales de l'application.
- Gestion des différences d'affichage entre Desktop et Mobile.

L'objectif est désormais de capitaliser sur ce travail en développant un moteur générique, réutilisable dans plusieurs applications React, sans avoir à réécrire toute la logique de fonctionnement de Driver.js à chaque nouveau projet.

## 2. Objectif principal

Concevoir et développer une bibliothèque React réutilisable, idéalement nommée `react-driver-guide`, qui encapsule la logique technique nécessaire à la création et au pilotage de guides interactifs basés sur Driver.js.

La bibliothèque devra permettre à une application consommatrice de créer un guide interactif simplement en fournissant :
- Une liste d'étapes.
- Les sélecteurs des éléments à cibler.
- Les contenus des bulles explicatives.
- Les options de personnalisation.
- Les éventuels callbacks métier.

La bibliothèque ne devra contenir aucune logique métier spécifique au projet actuel.

## 3. Principes architecturaux obligatoires

### 3.1 Séparation des responsabilités

Distinguer clairement deux niveaux :

**A. Le moteur générique (bibliothèque)**

Il doit gérer :
- L'initialisation de Driver.js.
- La création et la destruction des instances.
- Le démarrage et l'arrêt du guide.
- La navigation entre les étapes.
- La gestion des événements Driver.js.
- La recherche des éléments DOM.
- La vérification de visibilité des éléments.
- L'attente asynchrone de disponibilité des éléments.
- La gestion des transitions asynchrones génériques.
- Le nettoyage des ressources.

**B. La configuration métier (application consommatrice)**

Elle doit gérer :
- Les étapes spécifiques au projet.
- Les titres et descriptions.
- Les sélecteurs `data-tour`.
- L'ouverture et la fermeture des modales.
- Les interactions avec Redux ou tout autre système de gestion d'état.
- Les règles métier associées au parcours utilisateur.

La bibliothèque ne doit avoir aucune dépendance directe à Redux, aux composants du projet actuel ou à ses fonctionnalités métier.

### 3.2 Technologies et packaging

- React.
- TypeScript pour le développement de la bibliothèque.
- Driver.js (`^1.14.0`) comme moteur d'affichage.
- Hooks React natifs.
- Respect des bonnes pratiques de développement de bibliothèques réutilisables.

Contraintes de packaging :
- `react` et `react-dom` doivent être déclarés en `peerDependencies`, afin d'éviter d'embarquer une seconde instance de React dans les applications consommatrices.
- `driver.js` doit être géré comme dépendance de la bibliothèque (ou `peerDependency` documentée si l'hôte le maîtrise).
- **Dépôt / dossier dédié :** développer la bibliothèque dans un package isolé (ex. `../react-driver-guide` avec ses propres `tsconfig.json`, build ESM/CJS + `.d.ts` via `tsup` ou Vite library mode, et suite de tests `Vitest`), puis la lier localement dans S2Q via `file:../react-driver-guide` pendant la phase d'intégration.
- **Distribution du CSS :** exporter explicitement les styles (ex. `react-driver-guide/styles.css` réexportant `driver.js/dist/driver.css` + un thème optionnel piloté par variables CSS comme `--driver-primary-color`) pour éviter tout blocage côté bundler de l'application hôte.

## 4. Structure de fichiers proposée

Proposer une architecture modulaire, claire et évolutive.

Exemple indicatif :

```text
react-driver-guide/
├── src/
│   ├── hooks/
│   │   └── useDriverGuide.ts
│   │
│   ├── utils/
│   │   ├── findVisibleElement.ts
│   │   ├── waitForVisibleElement.ts
│   │   └── delay.ts
│   │
│   ├── types/
│   │   └── guide.types.ts
│   │
│   ├── config/
│   │   └── defaults.ts
│   │
│   ├── styles/
│   │   └── guide.css
│   │
│   └── index.ts
│
├── tests/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── README.md
└── ...
```

Cette structure est une proposition. Tu peux l'adapter si une organisation plus pertinente est identifiée.

Éviter de multiplier inutilement les fichiers ou les abstractions.

## 5. API publique attendue

La bibliothèque devra exposer un hook principal :

```ts
useDriverGuide()
```

Exemple d'utilisation souhaitée :

```tsx
import { useDriverGuide } from 'react-driver-guide';

const steps = [
  {
    element: '[data-tour="dashboard"]',
    popover: {
      title: 'Tableau de bord',
      description: 'Bienvenue sur votre tableau de bord.',
    },
  },
  {
    element: '[data-tour="profile"]',
    popover: {
      title: 'Votre profil',
      description: 'Gérez vos informations personnelles.',
    },
  },
];

function Dashboard() {
  const {
    start,
    destroy,
    isActive,
  } = useDriverGuide({
    steps,
    options: {
      showProgress: true,
      animate: true,
      nextBtnText: 'Suivant',
      prevBtnText: 'Précédent',
      doneBtnText: 'Terminer',
    },
  });

  return (
    <button onClick={start}>
      Découvrir le site
    </button>
  );
}
```

L'API définitive devra être typée et documentée.

### Méthodes publiques attendues

- `start()` : démarrer le guide.
- `destroy()` : détruire proprement le guide.
- `isActive` : booléen **réactif** (géré via `useState`, synchronisé au `start()` et dans `onDestroyed`) afin que l'UI consommatrice se re-rende automatiquement à l'ouverture/fermeture du guide.

Étudier également la pertinence d'exposer des méthodes supplémentaires comme `moveNext()` et `movePrevious()`.

Ne pas exposer inutilement l'instance interne de Driver.js : conserver une abstraction propre.

## 6. Fonctionnalités techniques à développer

### 6.1 Gestion de l'instance Driver.js

Utiliser `useRef` pour conserver l'instance Driver.js.

Garantir :
- Une seule instance active par hook.
- La destruction de l'ancienne instance avant un nouveau démarrage.
- Une initialisation propre.
- Un nettoyage automatique lors du démontage du composant.
- L'absence de fuite de ressources.

### 6.2 Recherche des éléments DOM

Développer une fonction générique `findVisibleElement()`.

Elle devra :
- Accepter un sélecteur CSS ou un tableau de sélecteurs.
- Rechercher les éléments dans le DOM.
- Vérifier leur existence.
- Vérifier leur visibilité.
- Retourner le premier élément correspondant et visible.
- Retourner `null` si aucun élément valide n'est trouvé.

Prendre en compte les interfaces Desktop et Mobile où plusieurs sélecteurs peuvent correspondre à une même fonctionnalité.

### 6.3 Attente asynchrone des éléments

Développer une fonction `waitForVisibleElement()`.

Elle devra :
- Attendre qu'un élément devienne disponible **et réellement visible** (ce que le `waitForElement` natif de `driver.js` `1.14.0` ne garantit pas sur les sélecteurs multi-écrans `display: none`).
- Accepter un délai maximal configurable.
- Retourner l'élément trouvé ou `null` après expiration du délai.
- Éviter les boucles de vérification inutiles et ne pas sur-enginer la mécanique si `requestAnimationFrame` + timeout annulable suffit.
- Permettre une annulation propre (ex. via `AbortSignal` ou drapeau d'annulation au démontage / `destroy()`).

### 6.4 Gestion des transitions asynchrones

Prévoir un mécanisme déclaratif permettant d'exécuter une action asynchrone avant de passer à l'étape suivante ou précédente, **sans obliger l'appelant à manipuler `driver.moveNext()` / `driver.movePrevious()`**.

*(Rappel technique : dans `driver.js`, définir directement `popover.onNextClick` bloque l'avance automatique. Le moteur doit donc encapsuler ces hooks via des callbacks dédiés comme `beforeNext` / `beforePrev`.)*

Exemple d'utilisation :

```ts
{
  element: ['[data-tour="ticket-desktop"]', '[data-tour="ticket-mobile"]'],
  waitForTarget: true,
  popover: {
    title: 'Prise de ticket',
    description: 'Découvrez cette fonctionnalité.',
  },
  beforeNext: async () => {
    // Action propre à l'application (ex. ouverture d'une modale + délai animation).
  },
  beforePrev: async () => {
    // Action de retour propre à l'application (ex. fermeture ou changement de modale).
  },
}
```

Comportement du moteur lors d'une transition (`beforeNext` / `beforePrev`) :
1. Verrouiller les transitions concurrentes (anti-double-clic).
2. Exécuter `await beforeNext()` (ou `beforePrev()`).
3. Attendre si besoin la visibilité de la cible via `waitForVisibleElement()`.
4. Vérifier que le guide est toujours actif avant d'appeler `moveNext()` / `movePrevious()`.
5. En cas d'erreur du callback, libérer le verrou et ne pas figer l'interface.
6. Relier dynamiquement les transitions si des étapes facultatives non visibles ont été filtrées au démarrage.

Ne pas imposer un système de modales propriétaire ni de dépendance Redux.

### 6.5 Personnalisation

Permettre à chaque application de personnaliser les options de Driver.js.

Prévoir :
- Les textes des boutons.
- L'affichage de la progression.
- Les animations.
- Le défilement.
- La position des bulles.
- Les styles personnalisés.
- Les callbacks de cycle de vie.

Les options natives de Driver.js devront rester accessibles autant que possible, tout en permettant à la bibliothèque de conserver le contrôle de son cycle de vie.

### 6.6 Responsive

La bibliothèque devra pouvoir fonctionner sur Desktop, Tablette et Mobile.

Ne pas imposer de breakpoint métier fixe dans le moteur.

La sélection des cibles Desktop/Mobile doit pouvoir être définie par l'application consommatrice, notamment via des sélecteurs alternatifs.

## 7. Gestion des erreurs et cas limites

Prévoir les situations suivantes :

- Aucun élément correspondant à une étape.
- Élément présent mais invisible.
- Élément qui disparaît pendant le parcours.
- Modale qui ne s'ouvre pas.
- Callback asynchrone qui échoue.
- Utilisateur qui ferme manuellement le guide.
- Démarrage répété du guide.
- Composant React démonté pendant un parcours actif.
- Plusieurs guides potentiellement présents dans une même application.

Le moteur ne doit pas laisser une instance active ou une interface bloquée après une erreur.

Documenter le comportement adopté pour chaque situation.

## 8. Tests attendus

Mettre en place des tests automatisés pour vérifier :

- La création et le démarrage du guide.
- La destruction de l'instance.
- Le nettoyage au démontage du composant.
- La recherche des éléments visibles.
- La gestion des sélecteurs multiples.
- Le fonctionnement du timeout.
- Les transitions asynchrones.
- La prévention des transitions concurrentes.
- La gestion des erreurs des callbacks.
- Le comportement lorsque les éléments disparaissent.

Utiliser `Vitest`, `jsdom` et `@testing-library/react` dans l'environnement de la bibliothèque, en mockant explicitement `getBoundingClientRect()` et `getComputedStyle()` (absents du rendu réel dans `jsdom`) pour fiabiliser les tests de visibilité.

## 9. Documentation

Créer un README complet contenant :

1. Présentation de la bibliothèque.
2. Prérequis et installation.
3. Configuration initiale.
4. Exemple d'utilisation simple.
5. Définition des étapes.
6. Personnalisation des options.
7. Utilisation des callbacks.
8. Gestion des modales.
9. Gestion des interfaces Desktop/Mobile.
10. Gestion des erreurs.
11. Exemple d'intégration dans une application React existante.

La documentation doit permettre à un développeur React de comprendre et d'utiliser la bibliothèque sans devoir lire son code source.

## 10. Intégration dans le projet actuel

Après la création du moteur générique :

1. Identifier la logique actuellement présente dans `useUserGuide`.
2. Distinguer les fonctionnalités génériques des fonctionnalités spécifiques à S2Q.
3. Migrer les fonctionnalités génériques vers la nouvelle bibliothèque.
4. Remplacer progressivement le hook actuel par l'utilisation de la bibliothèque.
5. Conserver dans S2Q la configuration des étapes, les sélecteurs et les interactions Redux.
6. Vérifier que le parcours existant fonctionne exactement comme avant.

Aucune régression ne doit être introduite dans le guide actuel.

Conserver notamment :
- Les cinq étapes de présentation de l'accueil.
- Les trois parcours de modales : Ticket, Carte des agences et Satisfaction.
- La navigation Suivant / Précédent entre les modales.
- La gestion Desktop/Mobile.
- La fermeture des modales lorsque le guide est interrompu.

## 11. Contraintes de développement

- Ne pas réécrire inutilement les fonctionnalités déjà existantes.
- Ne pas introduire de dépendances superflues.
- Respecter les conventions de nommage et l'organisation du projet.
- Privilégier la composition et les fonctions réutilisables.
- Éviter les abstractions excessives.
- Documenter les choix architecturaux importants.
- Ne pas masquer les erreurs importantes avec des fallbacks silencieux.
- Ne pas modifier les fonctionnalités métier existantes sans justification.

## 12. Critères d'acceptation

Le ticket sera considéré comme terminé lorsque :

- [ ] Le moteur générique est développé en TypeScript.
- [ ] Le hook `useDriverGuide` est utilisable dans une application React indépendante.
- [ ] L'application consommatrice peut définir librement ses étapes.
- [ ] Les options de Driver.js sont personnalisables.
- [ ] Les éléments DOM peuvent être recherchés et attendus de manière fiable.
- [ ] Les callbacks asynchrones sont correctement gérés.
- [ ] Les transitions concurrentes sont maîtrisées.
- [ ] Le nettoyage des instances est garanti.
- [ ] Les tests automatisés passent.
- [ ] La documentation est disponible.
- [ ] Le guide S2Q utilise le nouveau moteur.
- [ ] Le comportement fonctionnel du guide S2Q est conservé.

## 13. Méthodologie de réalisation attendue

Ne pas commencer par déplacer tout le code actuel.

Procéder progressivement :

**Phase 1 — Analyse**
- Auditer le hook `useUserGuide` existant.
- Identifier les responsabilités génériques et métier.
- Proposer l'API publique et les types TypeScript.
- Présenter l'architecture retenue.

**Phase 2 — Développement du moteur**
- Développer le hook générique.
- Développer les utilitaires DOM.
- Implémenter le cycle de vie et les transitions.
- Ajouter les tests.

**Phase 3 — Migration**
- Intégrer la bibliothèque dans S2Q.
- Adapter le hook métier existant.
- Vérifier l'absence de régression.

**Phase 4 — Documentation et validation**
- Finaliser le README.
- Vérifier les scénarios Desktop/Mobile.
- Vérifier tous les critères d'acceptation.

Avant de commencer l'implémentation, présenter brièvement l'analyse de l'existant, l'architecture proposée et l'API publique envisagée pour validation.

**Livrable final :** un moteur React/TypeScript indépendant, documenté, testé et réutilisé dans le projet actuel, prêt à être partagé avec de futurs projets React.
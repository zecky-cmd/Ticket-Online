# react-driver-guide

Bibliothèque React TypeScript légère et réutilisable pour créer des guides utilisateur interactifs basés sur **Driver.js** (`^1.14.0`).

Elle encapsule le cycle de vie de Driver.js, la détection des cibles visibles (Desktop / Mobile), l'attente asynchrone des éléments (modales, onglets, chargements) et le verrouillage des transitions, sans dépendre d'aucun state manager ni système de modales propriétaire.

---

## 1. Prérequis et installation

- **React** `>= 18` (`18.x` ou `19.x`)
- **React DOM** `>= 18`

```bash
npm install react-driver-guide
```

En installation locale (workspace ou dossier frère) :

```bash
npm install file:./packages/react-driver-guide
```

---

## 2. Configuration initiale (CSS)

Importez la feuille de style de la bibliothèque dans votre point d'entrée CSS ou JS. Elle inclut `driver.js/dist/driver.css` ainsi que des variables CSS personnalisables :

```css
/* Dans src/index.css */
@import "react-driver-guide/styles.css";
```

Ou en JavaScript :

```js
import 'react-driver-guide/styles.css';
```

---

## 3. Exemple d'utilisation simple

```tsx
import { useDriverGuide } from 'react-driver-guide';

const steps = [
  {
    element: '[data-tour="dashboard"]',
    popover: {
      title: 'Tableau de bord',
      description: 'Retrouvez ici vos indicateurs principaux.',
      side: 'bottom',
    },
  },
  {
    element: '[data-tour="profile"]',
    popover: {
      title: 'Votre profil',
      description: 'Mettez à jour vos coordonnées à tout moment.',
    },
  },
];

export function Dashboard() {
  const { start, destroy, isActive } = useDriverGuide({ steps });

  return (
    <div>
      <button type="button" onClick={() => start()} disabled={isActive}>
        Découvrir l'application
      </button>
      {isActive && (
        <button type="button" onClick={destroy}>
          Quitter le guide
        </button>
      )}
    </div>
  );
}
```

---

## 4. Définition des étapes (`GuideStep`)

| Propriété | Type | Description |
|---|---|---|
| `element` | `string \| string[] \| Element \| (() => Element \| null)` | Sélecteur CSS, liste de sélecteurs (Desktop/Mobile), élément DOM ou fonction dynamique. Si omis, la bulle s'affiche au centre. |
| `popover` | `GuidePopover` | Titre, description, placement (`side`, `align`), libellés de boutons, classe CSS (`popoverClass`), etc. |
| `waitForTarget` | `boolean \| number` | Attend que la cible devienne visible (`true` = `1500 ms` par défaut, ou durée en ms). |
| `skipIfMissing` | `boolean` | Ignore l'étape au démarrage si la cible statique est absente ou invisible (défaut `true`, ignoré si `waitForTarget` est actif). |
| `beforeNext` | `(ctx) => void \| Promise<void>` | Action asynchrone exécutée avant d'avancer à l'étape suivante. |
| `beforePrev` | `(ctx) => void \| Promise<void>` | Action asynchrone exécutée avant de revenir à l'étape précédente. |
| `disableActiveInteraction` | `boolean \| 'clicks'` | Option native Driver.js de blocage des clics sur l'élément actif. |
| `scrollIntoView` | `boolean \| ScrollIntoViewOptions` | Option de défilement automatique vers l'élément. |

---

## 5. Personnalisation des options (`options`)

Toutes les options de configuration Driver.js (hors `steps` et callbacks internes) peuvent être surchargées :

```tsx
const guide = useDriverGuide({
  steps,
  options: {
    showProgress: true,
    animate: true,
    smoothScroll: true,
    allowClose: true,
    stagePadding: 8,
    stageRadius: 18,
    popoverOffset: 14,
    popoverClass: 'mon-theme-popover',
    progressText: '{{current}} / {{total}}',
    nextBtnText: 'Suivant',
    prevBtnText: 'Précédent',
    doneBtnText: 'Terminer',
    defaultWaitTimeout: 1500,
  },
});
```

Pour adapter les couleurs à votre marque, surchargez les variables CSS ou ciblez votre `popoverClass` :

```css
:root {
  --driver-primary-color: #008056;
  --driver-popover-radius: 1.25rem;
}
```

---

## 6. Utilisation des callbacks de cycle de vie

```tsx
const guide = useDriverGuide({
  steps,
  onStart: () => console.log('Guide démarré'),
  onComplete: () => console.log('Guide terminé jusqu’à la fin'),
  onClose: (reason) => console.log('Guide fermé :', reason),
  onError: (error, step) => console.error('Erreur sur étape :', step, error),
});
```

- `onComplete` est appelé uniquement lorsque l'utilisateur valide la dernière étape (*Terminer*).
- `onClose(reason)` est appelé à toute fermeture (`done`, `close`, `escape`, `overlay`, `api`).

---

## 7. Gestion des modales et transitions asynchrones

Le moteur gère le verrouillage anti-double-clic et attend l'apparition de la cible dans le DOM sans exposer Driver.js :

```tsx
const steps = [
  {
    element: '[data-tour="open-modal-btn"]',
    popover: {
      title: 'Nouvelle demande',
      description: 'Cliquez sur Suivant pour ouvrir le formulaire.',
    },
    beforeNext: async () => {
      openModal('create');
      await delay(320); // Laisse l'animation CSS de la modale se terminer
    },
  },
  {
    element: '[data-tour="modal-form"]',
    waitForTarget: 1500,
    popover: {
      title: 'Formulaire',
      description: 'Remplissez vos informations ici.',
    },
    beforePrev: async () => {
      closeModal();
      await delay(240);
    },
  },
];
```

Si le guide est interrompu pendant qu'une modale est ouverte, fermez-la dans `onClose` si elle avait été ouverte par le guide.

---

## 8. Gestion des interfaces Desktop / Mobile

Passez un tableau de sélecteurs dans `element` : `findVisibleElement` sélectionne automatiquement le premier élément réellement visible (`display !== 'none'`, dimensions non nulles) :

```tsx
{
  element: ['[data-tour="desktop-nav"]', '[data-tour="mobile-nav"]'],
  popover: {
    title: 'Navigation',
    description: 'Accédez rapidement aux sections principales.',
    side: isMobile ? 'top' : 'bottom',
  },
}
```

Si aucun sélecteur n'est visible (ex. barre de recherche masquée sur mobile), l'étape est automatiquement ignorée grâce à `skipIfMissing: true`.

---

## 9. Gestion des erreurs et cas limites

- **Cible absente au démarrage :** ignorée si `skipIfMissing !== false` (ou fallback sûr sur `document.body` si `skipIfMissing: false`).
- **Cible introuvable après `waitForTarget` :** `onError` est déclenché, le verrou de transition est relâché et le guide reste contrôlable sans bloquer la page.
- **Erreur dans `beforeNext` / `beforePrev` :** capturée, transmise à `onError`, verrou libéré.
- **Double-clic rapide :** les clics concurrents pendant une transition asynchrone sont ignorés.
- **Démontage du composant React :** l'instance Driver.js et toute attente `requestAnimationFrame` en cours sont immédiatement annulées.

---

## 10. API publique retournée par `useDriverGuide`

- `start(stepIndex?: number): void` — Démarre le guide (détruit toute instance précédente active).
- `destroy(): void` — Ferme immédiatement le guide et annule les transitions en attente.
- `moveNext(): void` — Avance d'une étape en passant par `beforeNext` et `waitForTarget`.
- `movePrevious(): void` — Recule d'une étape en passant par `beforePrev` et `waitForTarget`.
- `isActive: boolean` — État réactif indiquant si le guide est affiché.

---

## 11. Exemple d'intégration dans une application React existante

```tsx
import { useRef } from 'react';
import { delay, useDriverGuide } from 'react-driver-guide';

export function useAppGuide({ openModal, closeModal }) {
  const openedByGuideRef = useRef(false);

  const steps = [
    {
      element: '[data-tour="hero-cta"]',
      popover: { title: 'Démarrer', description: 'Action principale.' },
      beforeNext: async () => {
        openedByGuideRef.current = true;
        openModal('ticket');
        await delay(320);
      },
    },
    {
      element: ['[data-tour="ticket-desktop"]', '[data-tour="ticket-mobile"]'],
      waitForTarget: 1500,
      popover: { title: 'Parcours', description: 'Suivez les étapes.' },
      beforePrev: async () => {
        openedByGuideRef.current = false;
        closeModal();
        await delay(240);
      },
    },
  ];

  const { start } = useDriverGuide({
    steps,
    onClose: () => {
      if (openedByGuideRef.current) {
        openedByGuideRef.current = false;
        closeModal();
      }
    },
  });

  return { startGuide: () => start() };
}
```

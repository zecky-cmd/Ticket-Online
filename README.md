# TICKET-ONLINE | S2Q

Portail client **S2Q** (Synapse Queue System) : consultation des agences en temps réel, prise de rendez-vous (ticket en ligne) et avis de satisfaction.

## Stack technique

| Outil | Usage |
|---|---|
| **React 19** + **Vite 8** | Application et build |
| **Redux Toolkit** | État global (thème, modales, agence, ticket) |
| **Tailwind CSS v4** | Styles (configuration CSS-first dans `src/assets/css/index.css`) |
| **Axios** | Appels HTTP vers la gateway S2Q |
| **Leaflet / react-leaflet** | Cartes des agences |
| **Lucide React** | Icônes |
| **Google Fonts** | Montserrat (police active) |

## Démarrage

```bash
npm install
npm run dev                # serveur de développement
npm run build              # build de production
npm run lint               # ESLint
```

### Configuration client

Toute la configuration statique du client est centralisée dans `src/config/siteConfig.js` :

| Clé | Requis | Description |
|---|---|---|
| `societe.id` | ✅ | Identifiant société (`lg_socid`), requis par la plupart des endpoints publics |
| `societe.code` | — | Code société (`lg_soccode`) |
| `contact.phone` | — | Numéro d'assistance affiché dans l'en-tête |
| `brand` / `footer` | — | Logo, nom, suffixe et slogan |

L'URL de base de l'API est déduite automatiquement de l'environnement dans `src/services/serveur.js` ; aucun fichier `.env` n'est nécessaire.

## Services API utilisés

La configuration réseau est centralisée dans `src/services/serveur.js` :

- **Développement** : `http://SYNAPSEPCDEV07:9081/s2q/`
- **Production** : reverse proxy `https://gfadiffuseur-backend.apps.bni/s2q/` (ou même hôte, port 9081)

Le backend expose une gateway qui route vers les micro-services. Les réponses suivent le format `{ reponse, message, data }` (normalisé par `src/services/apiHelpers.js`).

### Micro-services consommés

| Micro-service | Préfixe | Usage dans le projet |
|---|---|---|
| **admin-service** | `/admin-service` | Agences temps réel, gestionnaires, rendez-vous (création, captcha, disponibilités) |
| **parametre-service** | `/parametre-service` | Catalogue des prestations, satisfaction, justificatifs, médias |
| **configuration-service** | `/configuration-service` | Déclaré dans `API_SERVICES` mais **non utilisé** actuellement |

### Endpoints détaillés

| Méthode | Endpoint | Service consommateur | Description |
|---|---|---|---|
| `GET` | `/admin-service/public/agencesLive` | `agencyService` | Agences + affluence et temps d'attente en temps réel |
| `GET` | `/parametre-service/public/agenceprestations` | `catalogService` | Services et prestations d'une agence |
| `GET` | `/admin-service/public/gestionnaires` | `gestionnaireService` | Gestionnaires d'une agence/prestation (retourne `manager_token`) |
| `GET` | `/admin-service/public/rendezvous/captcha` | `ticketService` | Challenge anti-robot (étape 1) : `captcha_token` + image SVG |
| `GET` | `/admin-service/public/rendezvous/disponibilites` | `ticketService` | Créneaux disponibles d'une date (header `X-Manager-Token`) |
| `POST` | `/admin-service/public/rendezvous` | `ticketService` | Création du rendez-vous (étape 2 : `captcha_token` + `captcha_answer`) |
| `GET` | `/parametre-service/satisfaction/listSatisfaction` | `satisfactionService` | Émoticônes du groupe de satisfaction actif |
| `GET` | `/parametre-service/justificatif/listJustificatif` | `satisfactionService` | Justificatifs (filtrables par `lg_satisid`) |
| `POST` | `/parametre-service/satisfaction/saveVote` | `satisfactionService` | Enregistrement / mise à jour du vote |
| `GET` | `/parametre-service/medias/getFile` | `satisfactionService` | Images des émoticônes (`?filename=...`) |

### Points d'attention API

- **Captcha en 2 étapes** : le challenge est à usage unique (TTL 300 s). En cas de `403 CAPTCHA_FAILED`, un nouveau challenge doit être chargé. Le captcha est conditionné côté backend par `PUBLIC_RDV_CAPTCHA_REQUIRED`.
- **Gestionnaire** : l'API ne renvoie pas d'identifiant interne ; le `manager_token` (opaque) sert d'identifiant et est transmis lors de la réservation (`manager_token` dans le body, `X-Manager-Token` en header pour les disponibilités).
- **QR code** : la création d'un rendez-vous renvoie `qr_code_data_url` (PNG), affiché sur le reçu.
- Les états vides et erreurs réseau sont affichés tel quel (aucune donnée simulée).

## Structure du projet

```
src/
├── assets/css/          # Configuration Tailwind v4 (@theme, police)
├── config/              # siteConfig (identité, contact, footer)
├── features/            # Slices Redux (thème, modales, agence, ticket)
├── hooks/               # Hooks partagés (useSociete, useAgence, usePrimaryColor)
├── components/          # Composants partagés (BottomNav, UI, wizard)
├── layout/              # Layout, Header, Footer et container
├── screen/
│   ├── home/            # Accueil : hero, accès rapides, fluidité, expérience
│   ├── map/             # Carte des agences
│   ├── ticket/          # Parcours de prise de ticket (étapes + reçu)
│   └── satisfaction/    # Parcours d'avis client
├── services/            # Clients API (Axios) par domaine
├── store/               # Store Redux
└── theme/               # Thèmes couleurs et affluence
```

## Personnalisation

- **Couleurs / thème** : `src/theme/themes.js` (et tokens Tailwind dans `src/assets/css/index.css`)
- **Police** : une seule ligne à modifier — `--font-sans` dans `src/assets/css/index.css`
- **Identité / contact** : `src/config/siteConfig.js`

## Documentation

- `docs/captcha-api.md` — flux CAPTCHA complet (backend)
- `docs/admin-service-openapi.json` — spec OpenAPI de la gateway S2Q (tous micro-services)


# RÈGLE D'ARCHITECTURE — NORMALISATION DES DONNÉES API

## 1. Principe général

Toutes les données provenant du backend doivent être normalisées avant d'être consommées par les composants React, Redux ou les hooks de l'application.

Le backend utilise une nomenclature historique en `snake_case`, avec des préfixes indiquant généralement le type de données (`str_`, `lg_`, `int_`, etc.).

Le frontend doit utiliser exclusivement le `camelCase`, tout en conservant la signification et la structure métier des champs d'origine.

**Règle fondamentale : ne pas simplement convertir les noms de variables. Respecter leur sémantique et leur contexte métier.**

## 2. Convention de transformation

Lors de la normalisation :

- Supprimer les préfixes techniques historiques tels que `str_`, `lg_`, `int_`, `bool_` lorsqu'ils représentent uniquement le type de données.
- Conserver les préfixes métier qui identifient une entité ou un domaine, par exemple `soc`, `age`, `tic`, `cli`.
- Convertir les différents segments en `camelCase`.
- Ne pas supprimer arbitrairement les informations métier présentes dans les noms de champs.
- Ne pas inventer de nouvelles abréviations ou modifier la signification des propriétés.

### Exemple : réponse API Société

Données brutes reçues du backend :

```json
{
  "lg_socid": "13711124",
  "str_socname": "BNI",
  "str_socdescription": "BANQUE NATIONALE D'INVESTISSEMENT",
  "str_soccode": "CI092",
  "str_soclogo": "CI092.png",
  "logo_url": "/logo/CI092.png",
  "logo_base64": "data:image/png;base64,...",
  "lg_socpaysid": "LS000000000000000428",
  "str_socaddress": "PLATEAU RUE ANOMA",
  "str_socmail": "bni@bni.ci",
  "str_socphone": "+22527000000",
  "str_soclienapp": "http://www.synapseg",
  "str_socslogan": "Slagan de l'entreprise",
  "str_soccolor": "#2xxx",
  "str_soclogosec": "logo.jpg",
  "str_socsong": "off",
  "str_socmodeauth": null,
  "int_socnbrereservday": null
}
```

Modèle attendu côté frontend :

```javascript
{
  socId: "13711124",
  socName: "BNI",
  socDescription: "BANQUE NATIONALE D'INVESTISSEMENT",
  socCode: "CI092",
  socLogo: "CI092.png",
  logoUrl: "/logo/CI092.png",
  logoBase64: "data:image/png;base64,...",
  socPaysId: "LS000000000000000428",
  socAddress: "PLATEAU RUE ANOMA",
  socMail: "bni@bni.ci",
  socPhone: "+22527000000",
  socLienApp: "http://www.synapseg",
  socSlogan: "Slagan de l'entreprise",
  socColor: "#2xxx",
  socLogoSec: "logo.jpg",
  socSong: "off",
  socModeAuth: null,
  socNbreReservDay: null
}
```

## 3. Correspondance des nomenclatures

| Champ API (snake_case) | Champ Frontend (camelCase) |
|---|---|
| `lg_socid` | `socId` |
| `str_socname` | `socName` |
| `str_socdescription` | `socDescription` |
| `str_soccode` | `socCode` |
| `str_soclogo` | `socLogo` |
| `logo_url` | `logoUrl` |
| `logo_base64` | `logoBase64` |
| `lg_socpaysid` | `socPaysId` |
| `str_socaddress` | `socAddress` |
| `str_socmail` | `socMail` |
| `str_socphone` | `socPhone` |
| `str_soclienapp` | `socLienApp` |
| `str_socslogan` | `socSlogan` |
| `str_soccolor` | `socColor` |
| `str_soclogosec` | `socLogoSec` |
| `str_socsong` | `socSong` |
| `str_socmodeauth` | `socModeAuth` |
| `int_socnbrereservday` | `socNbreReservDay` |

**Attention :** cette correspondance est un exemple de convention à appliquer. Pour chaque nouveau champ, vérifier sa signification métier et conserver les conventions déjà établies dans le modèle concerné.

## 4. Respecter le découpage architectural

La normalisation doit être effectuée à la frontière entre le backend et le frontend, idéalement dans les services ou les fonctions dédiées aux transformations.

Responsabilités :

- **API / Backend :** conserve sa nomenclature d'origine.
- **Service / Mapper :** transforme les champs bruts en propriétés camelCase.
- **Redux Toolkit :** stocke exclusivement les données normalisées.
- **Selectors / Hooks :** exposent les données selon le modèle frontend.
- **Composants React :** ne consomment jamais directement les propriétés brutes de l'API.

Exemple :

```javascript
// À éviter dans un composant React
data.str_socname

// Convention attendue
data.socName
```

## 5. Règles de vigilance

1. Ne pas introduire de nouvelles conventions de nommage différentes d'un module à l'autre.
2. Ne pas effectuer plusieurs normalisations successives d'une même donnée.
3. Ne pas modifier arbitrairement les noms des propriétés déjà établies dans Redux et les services.
4. Vérifier les consommateurs existants avant de renommer une propriété.
5. Préserver les valeurs `null`, les chaînes vides et les valeurs numériques conformément au contrat API et aux besoins métier.
6. Ne pas transformer automatiquement tous les champs d'une réponse sans vérifier leur signification.
7. Respecter les structures imbriquées et les objets métier de l'API.

## 6. Consigne avant toute nouvelle implémentation

Avant de consommer une nouvelle réponse API :

- Identifier les champs bruts reçus.
- Examiner leur nomenclature et leur signification.
- Définir leur correspondance camelCase.
- Vérifier si un modèle frontend existe déjà.
- Réutiliser le modèle existant lorsqu'il est adapté.
- Centraliser la transformation dans le service ou le mapper approprié.

**Objectif final : obtenir un frontend homogène, découplé des conventions historiques du backend, avec une nomenclature camelCase prévisible et cohérente sur l'ensemble du projet.**
# Documentation API CAPTCHA — Prise de Rendez-vous en ligne

Extrait du Swagger de l'admin-service. Le CAPTCHA est un mécanisme anti-robot en 2 étapes
intégré dans le flow de création de ticket (rendezvous).

---

## VUE D'ENSEMBLE — Flux en 2 étapes

```
Étape 1 : GET  /s2q/admin-service/public/rendezvous/captcha
           → reçoit captcha_token + captcha_image (SVG)
           → afficher l'image à l'utilisateur

Étape 2 : POST /s2q/admin-service/public/rendezvous
           → envoyer captcha_token + captcha_answer (code tapé par l'utilisateur)
           → si correct → ticket créé
           → si incorrect → 403 CAPTCHA_FAILED → recommencer depuis étape 1
```

Le CAPTCHA est activé côté backend via la variable `PUBLIC_RDV_CAPTCHA_REQUIRED`.
S'il n'est pas activé, les champs `captcha_token` et `captcha_answer` sont ignorés.

---

## ÉTAPE 1 — Obtenir le challenge CAPTCHA

### Endpoint
```
GET /s2q/admin-service/public/rendezvous/captcha
```

### Description
- Génère un code secret côté serveur, le dessine dans une image SVG.
- Retourne `captcha_token` (identifiant du challenge) et `captcha_image` (image base64).
- **Le code secret n'est jamais retourné au frontend.**
- Le challenge est à usage unique.
- Expire après `PUBLIC_RDV_CAPTCHA_TTL_SECONDS` secondes (300s par défaut).
- Aucun accès Internet requis (`PUBLIC_RDV_CAPTCHA_PROVIDER=embedded`).
- Stockage côté serveur : Redis.

### Paramètres
Aucun paramètre requis.

### Réponse 200 — Challenge généré (succès)
```json
{
  "reponse": "success",
  "message": "Challenge anti-robot généré",
  "data": {
    "captcha_token": "a1b2c3d4e5f6...",
    "captcha_image": "data:image/svg+xml;base64,PHN2Zy...",
    "captcha_mime_type": "image/svg+xml",
    "expires_in": 300,
    "instructions": "Recopiez les 5 caractères affichés dans l'image."
  }
}
```

| Champ | Type | Description |
|---|---|---|
| `captcha_token` | string | Identifiant du challenge à conserver et renvoyer dans le POST |
| `captcha_image` | string | Image SVG encodée en base64, à afficher à l'utilisateur |
| `captcha_mime_type` | string | Toujours `"image/svg+xml"` |
| `expires_in` | number | Durée de validité en secondes (300 par défaut) |
| `instructions` | string | Message à afficher à l'utilisateur |

### Autres codes de réponse
| Code | Description |
|---|---|
| 429 | Trop de demandes de challenge — réessayer après le délai `Retry-After` |
| 503 | `CAPTCHA_UNAVAILABLE` : Redis ou le générateur local est indisponible |

---

## ÉTAPE 2 — Créer le rendez-vous avec réponse CAPTCHA

### Endpoint
```
POST /s2q/admin-service/public/rendezvous
```

### Description
- Route publique sans JWT.
- Réserve un créneau et crée un ticket de rendez-vous.
- Le ticket est **en attente** (`pending`) si un gestionnaire est requis,
  ou **confirmé immédiatement** pour une prestation de caisse (`str_prostype=1`).
- Lorsque `PUBLIC_RDV_CAPTCHA_REQUIRED` est actif :
  - Appeler d'abord le GET captcha (étape 1).
  - Afficher `captcha_image` à l'utilisateur.
  - Inclure `captcha_token` + `captcha_answer` dans ce POST.
- Le challenge est à usage unique : en cas d'échec, demander un nouveau challenge.
- Un QR code PNG (contenu = numéro du ticket) est retourné en base64 et en data URL pour le check-in à la borne.

### Header optionnel
| Nom | Type | Description |
|---|---|---|
| `X-Manager-Token` | string (header) | Jeton opaque du gestionnaire (recommandé ; alternative à `manager_token` dans le body) |

### Request body (application/json)
```json
{
  "lg_ageid": "13/111518440293004482",
  "lg_presid": "20261131541258674703",
  "manager_token": "v1.iv.ciphertext.tag",
  "captcha_token": "challenge-id-from-get-captcha",
  "captcha_answer": "ABC12",
  "int_tisclient": "1",
  "timeslot": {
    "day": "Mer",
    "date": "2026-11-04",
    "time": "10:00"
  },
  "str_ticemail": "client@example.com",
  "str_ticnom": "Awa",
  "str_ticprenom": "None",
  "str_ticphone": "+2250700000311"
}
```

| Champ | Type | Requis | Description |
|---|---|---|---|
| `lg_ageid` | string | ✅ | ID de l'agence |
| `lg_presid` | string | ✅ | ID de la prestation |
| `manager_token` | string | Conditionnel | Requis pour prestation de type 2 (gestionnaire) |
| `captcha_token` | string | Si CAPTCHA actif | Token reçu à l'étape 1 |
| `captcha_answer` | string | Si CAPTCHA actif | Code tapé par l'utilisateur depuis l'image |
| `int_tisclient` | string | ✅ | `"1"` = client existant, `"0"` = nouveau client |
| `timeslot.day` | string | ✅ | Jour court (ex: `"Mer"`) |
| `timeslot.date` | string | ✅ | Date ISO `YYYY-MM-DD`, max 1 mois d'avance |
| `timeslot.time` | string | ✅ | Heure `HH:mm`, dans les horaires de l'agence, créneaux de 30 min |
| `str_ticemail` | string | Optionnel | Email du client |
| `str_ticnom` | string | ✅ | Nom du client |
| `str_ticprenom` | string | ✅ | Prénom du client |
| `str_ticphone` | string | ✅ | Téléphone obligatoire (format international) |

### Règles métier importantes
- Créneau de 30 minutes dans les horaires de l'agence.
- `manager_token` obligatoire pour prestation de type 2.
- Téléphone obligatoire, date limitée à 1 mois d'avance.
- Un même client (téléphone ou email) ne peut pas réserver plus de 2 fois le même créneau.
- Quota : **3 rendez-vous actifs par téléphone**, **2 réservations par jour** pour un même client.
- Un créneau de gestionnaire déjà réservé est refusé (y compris en concurrence).

### Réponse 201 — Ticket créé avec succès
```json
{
  "reponse": "success",
  "message": "string",
  "data": {
    "str_ticnumero": "OAS001",
    "dt_rdv": "2026-11-16",
    "hr_debut": "10:00:00",
    "hr_fin": "10:30:00",
    "str_rdvstatut": "pending",
    "str_presname": "string",
    "str_agecode": "string",
    "str_agedescription": "string",
    "qr_code_content": "OAS001",
    "qr_code_base64": "string",
    "qr_code_data_url": "string",
    "qr_code_mime_type": "image/png"
  }
}
```

### Autres codes de réponse
| Code | Description |
|---|---|
| 400 | Données invalides **OU** `CAPTCHA_REQUIRED` si `captcha_token` / `captcha_answer` manquent. Body: `{ code: "GATEWAY_AUTH_REQUIRED" }` |
| 403 | `CAPTCHA_FAILED` : code incorrect, challenge expiré ou déjà utilisé → **demander un nouveau challenge via GET /public/rendezvous/captcha**. Body: `{ code: "GATEWAY_AUTH_REQUIRED" }` |
| 409 | Gestionnaire absent, créneau déjà réservé, doublon, quota quotidien/global ou conflit |

---

## IMPLÉMENTATION FRONTEND ATTENDUE

### Ce que l'agent doit faire dans le code :

1. **Dans `ticketService.js`** :
   - Ajouter une fonction `getCaptcha()` qui appelle `GET /public/rendezvous/captcha`
   - Modifier `createTicket()` pour accepter `captcha_token` et `captcha_answer` dans le payload

2. **Dans `StepCustomerInfo.jsx`** (ou une nouvelle étape dédiée) :
   - Appeler `getCaptcha()` lors de l'affichage de l'étape coordonnées
   - Afficher `captcha_image` (balise `<img src={captcha_image} />`) avec le message `instructions`
   - Ajouter un champ texte pour `captcha_answer`
   - Afficher un bouton "Rafraîchir" pour relancer `getCaptcha()` en cas d'expiration ou d'erreur 403

3. **Gestion des erreurs** :
   - `400` avec `CAPTCHA_REQUIRED` → afficher le CAPTCHA (il n'était pas chargé)
   - `403` `CAPTCHA_FAILED` → vider `captcha_answer`, recharger un nouveau challenge, afficher message d'erreur
   - `429` sur GET captcha → afficher "Trop de tentatives, réessayez dans quelques secondes"

4. **Dans `rendezvousMock.js`** :
   - Ajouter un mock pour `GET /public/rendezvous/captcha` retournant une image SVG de test
   - Simuler la validation du `captcha_answer` (accepter toute valeur non vide en mode mock)



------------- swagger  ---------------------
http://synapsepcdev07:9081/openapi.json?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjIwMjY2MjIxNDU0Njk3NDk4MzIxIiwidHlwZSI6ImFjY2VzcyIsImxnX3NvY2lkIjoiMTM3MTExMjQwMjU5ODQyNzc5NjQiLCJwcm9maWxzIjpbeyJsZ19wcm9pZCI6IjEiLCJzdHJfcHJvbmFtZSI6IlNVUEVSIEFETUlOIiwic3RyX3Byb2Rlc2NyaXB0aW9uIjoiU1VQRVIgQURNSU4iLCJzdHJfcHJvcGFnZWFjY3VlaWwiOiJEYXNoYm9hcmQiLCJzdHJfcHJvdHlwZSI6IlNVUEVSLVNZU1RFTSJ9LHsibGdfcHJvaWQiOiIxMTEyMTExNzIzNTgxMjQ2OTMxNCIsInN0cl9wcm9uYW1lIjoiUkVTUC4gQ0FJU1NFIiwic3RyX3Byb2Rlc2NyaXB0aW9uIjoiUkVTUE9OU0FCTEUgQ0FJU1NFIiwic3RyX3Byb3BhZ2VhY2N1ZWlsIjoiRGFzaGJvYXJkIiwic3RyX3Byb3R5cGUiOiJDVVNUT01FUiJ9LHsibGdfcHJvaWQiOiIxMzYxMzEzNTAxNjMwMTQyMzYzNSIsInN0cl9wcm9uYW1lIjoiQ09OU0VJTExFUiIsInN0cl9wcm9kZXNjcmlwdGlvbiI6IkNPTlNFSUxMRVIiLCJzdHJfcHJvcGFnZWFjY3VlaWwiOiJGcm9udE9mZmljZSIsInN0cl9wcm90eXBlIjoiQ1VTVE9NRVIifSx7ImxnX3Byb2lkIjoiMTQxMDI0MTA1MTQxMzcxMjYzMTkiLCJzdHJfcHJvbmFtZSI6IkNPTU1VTklDQVRJT04iLCJzdHJfcHJvZGVzY3JpcHRpb24iOiJDT01NVU5JQ0FUSU9OIiwic3RyX3Byb3BhZ2VhY2N1ZWlsIjoiRGlmZnVzZXVyIiwic3RyX3Byb3R5cGUiOiJDVVNUT01FUiJ9LHsibGdfcHJvaWQiOiIxMzcxMTE3MTM1NDc0MDg4MTEzNCIsInN0cl9wcm9uYW1lIjoiQURNSU5JU1RSQVRFVVIiLCJzdHJfcHJvZGVzY3JpcHRpb24iOiJBRE1JTklTVFJBVEVVUiIsInN0cl9wcm9wYWdlYWNjdWVpbCI6IkRhc2hib2FyZCIsInN0cl9wcm90eXBlIjoiU1lTVEVNIn1dLCJpYXQiOjE3OTQ5MDUwMzgsImV4cCI6MTc5NDkzMzgzOH0.jsqbuZ2UK5Z72ouPI6VRjxsRtXAFQWP5-tLQ_0X4nJ0
Ticket — Réponse backend : attribution automatique du gestionnaire (« Sans préférence »)
Statut : LIVRÉ — prêt pour intégration frontend  
Service : admin-service — API publique Rendez-vous  
Date : 2026-11-26  
En réponse à : « Ticket Backend — Attribution automatique du gestionnaire ("Sans préférence") »  
Migration BDD : aucune
1. Résumé
Le backend accepte désormais l'absence de gestionnaire pour une prestation str_prestype=2 :
- POST /s2q/admin-service/public/rendezvous : manager_token peut être absent, "" ou null → un gestionnaire est affecté automatiquement.
- GET /s2q/admin-service/public/rendezvous/disponibilites : appel sans X-Manager-Token ni manager_token → disponibilité calculée sur l'ensemble des gestionnaires habilités.
- Le comportement avec un manager_token explicite est inchangé.
➡️ Le contournement frontend peut être retiré.
2. POST /public/rendezvous — création « Sans préférence »
Requête
manager_token est optionnel pour une prestation de type gestionnaire. En mode « Sans préférence » :
- envoyer manager_token: "" (ou omettre le champ / envoyer null) ;
- ne pas envoyer X-Manager-Token ;
- ne pas envoyer lg_usrid (legacy toujours refusé).
{
  "lg_ageid": "13711151844929304482",
  "lg_presid": "20261131541258674703",
  "manager_token": "",
  "int_ticclient": "1",
  "timeslot": { "day": "Ven", "date": "2026-11-27", "time": "10:00" },
  "captcha_token": "challenge-id-from-get-captcha",
  "captcha_answer": "ABC12",
  "str_ticnom": "Awa",
  "str_ticprenoms": "Kone",
  "str_ticphone": "+2250700000311",
  "str_ticemail": "client@example.com",
  "str_ticlanguecode": "fr"
}
Les règles existantes restent applicables : CAPTCHA, créneaux de 30 min, horaires agence, 1 mois max, 1 RDV/jour/client, quota 3 RDV actifs/téléphone.
Traitement automatique
Le backend choisit un gestionnaire :
1. habilité pour l'agence et la prestation ;
2. présent (str_usrpresent = enable) ;
3. non absent sur le créneau demandé ;
4. sans rendez-vous déjà positionné sur ce créneau ;
5. le moins chargé du jour (pending + confirmed), puis tirage aléatoire à charge égale.
Le RDV suit le flux normal : statut pending + notifications habituelles (gestionnaire et client).
Réponse 201 (inchangée)
{
  "reponse": "success",
  "message": "Demande de rendez-vous enregistree",
  "data": {
    "str_ticnumero": "OAS001",
    "dt_rdv": "2026-11-27",
    "hr_debut": "10:00:00",
    "hr_fin": "10:30:00",
    "str_rdvstatut": "pending",
    "str_presname": "Assurance",
    "str_sername": "Service clientele",
    "str_agecode": "ABG",
    "str_agedescription": "ABENGOUROU",
    "qr_code_content": "OAS001",
    "qr_code_base64": "...",
    "qr_code_data_url": "data:image/png;base64,...",
    "qr_code_mime_type": "image/png"
  }
}
Le nom du gestionnaire affecté n'est pas exposé dans la réponse publique (aucune donnée interne). Si l'écran de confirmation doit l'afficher, ouvrir un ticket dédié.
Erreurs
Cas	HTTP	Corps
Aucun gestionnaire disponible	409	{"success":false,"message":"Aucun gestionnaire disponible pour cette prestation a cette date"}
Gestionnaire explicite absent sur le créneau (inchangé)	409	{"success":false,"message":"Le gestionnaire est absent sur ce creneau"}
Données invalides / CAPTCHA manquant	400	{"success":false,"message":"..."}
CAPTCHA invalide/expiré	403	{"success":false,"message":"..."}
CAPTCHA indisponible	503	{"success":false,"message":"..."}
3. GET /public/rendezvous/disponibilites — sans gestionnaire
GET /s2q/admin-service/public/rendezvous/disponibilites?lg_ageid=...&lg_presid=...&date=2026-11-27
- Sans X-Manager-Token et sans manager_token → mode automatique.
- bln_gestionnaire_absent: false tant qu'au moins un gestionnaire habilité est présent à la date.
- bln_gestionnaire_absent: true uniquement si tous sont absents → hr_ouverture et hr_fermeture à null, data: [].
- Avec un X-Manager-Token/manager_token explicite → comportement inchangé.
{
  "reponse": "success",
  "message": "Disponibilites recuperees",
  "data": {
    "lg_ageid": "15311135020432961225",
    "lg_presid": "20261131541258674703",
    "dt_date": "2026-11-27",
    "int_duree": 30,
    "hr_ouverture": "08:00",
    "hr_fermeture": "17:00",
    "bln_ferie": false,
    "bln_gestionnaire_absent": false,
    "data": [
      { "hr_debut": "08:00", "hr_fin": "08:30", "bln_disponible": true }
    ]
  }
}
4. Actions attendues côté frontend
5. Supprimer le contournement actuel (faux gestionnaire).
6. Pour « Sans préférence » : envoyer manager_token: "" (ou l'omettre) et ne pas envoyer X-Manager-Token.
7. Pour les disponibilités : appeler la route sans token.
8. Afficher le message backend en cas de 409 (aucun gestionnaire disponible).
9. Conserver l'affichage pending (le gestionnaire confirme ensuite).
10. Ne jamais envoyer lg_usrid en mode public.
11. Validation effectuée
- Dispo sans token → 200, bln_gestionnaire_absent: false, créneaux présents.
- POST manager_token: "" → 201, str_rdvstatut: "pending", gestionnaire affecté automatiquement.
- Gestionnaire absent → exclu de l'attribution ; bln_gestionnaire_absent: true ; POST → 409.
- Suppression de l'absence → retour à bln_gestionnaire_absent: false.
- Jeton explicite → comportement inchangé.
- Builds admin/gateway OK, tests admin 52/52, Swagger/openapi.json à jour, données de test nettoyées.
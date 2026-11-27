Ticket — Adaptation frontend du contrat agencesLive
Type : breaking change API  
Service : admin-service  
Endpoint : GET /s2q/admin-service/public/agencesLive  
Statut : backend modifié et déployé en dev, frontend à adapter  
Date : 27/11/2026
1. Objet
Le contrat public agencesLive a été assaini pour :
- respecter la nomenclature projet : str_, lg_, dt_, int_, num_ ;
- supprimer les alias dupliqués ; 
- séparer clairement les clients en attente, les opérateurs présents et les capacités fractionnaires ;
- fournir des effectifs entiers par famille (caisse, gestionnaire).
2. Contrat final
- Enveloppe : reponse, message, dt_updated, data.
- data reste un tableau d’agences.
- Champs plats, sans objets file_attente / files_attente.
- lg_ageid filtre toujours une agence précise.
- start et length ne sont pas utilisés : la route n’est pas paginée.
3. Sémantique importante
Clients
- int_agetotalwaiting : nombre total de clients en attente.
- int_agewaiting_caisse : clients en attente sur les files caisse.
- int_agewaiting_gestionnaire : clients en attente sur les files gestionnaire.
- int_agewaitminutes : attente maximale estimée, en minutes.
- int_agewaitminutes_caisse / int_agewaitminutes_gestionnaire : attente maximale par famille.
Opérateurs
- int_ageoperateurs_presents : nombre total d’opérateurs distincts présents.
- int_ageoperateurs_caisse : opérateurs distincts présents éligibles aux prestations caisse.
- int_ageoperateurs_gestionnaire : opérateurs distincts présents éligibles aux prestations gestionnaire.
- int_ageoperateurs_polyvalents : opérateurs éligibles aux deux familles.
- int_ageoperateurs_sans_famille : opérateurs présents hors caisse/gestionnaire.
Formule de contrôle :
operateurs_presents =
  operateurs_caisse
  + operateurs_gestionnaire
  - operateurs_polyvalents
  + operateurs_sans_famille
Capacités
Les capacités sont fractionnaires et ne représentent pas des personnes :
- num_agecapacite_caisse
- num_agecapacite_gestionnaire
- num_prescapaciteguichets (par prestation)
Exemple : 4.74 de capacité gestionnaire peut correspondre à 5 gestionnaires qui partagent leur temps entre plusieurs files.
4. Mapping des anciens champs
Ancien champ
int_agewaiting
int_tppnbrepersavt (niveau agence)
int_tppestimationattente (niveau agence)
str_agecurrentwaittime
str_tpptpsestattente (niveau agence)
str_agedistrict, str_agecommune
int_agecountersactive
int_agecountersactive_caisse
int_agecountersactive_gestionnaire
str_agecurrentwaittime_caisse
str_agecurrentwaittime_gestionnaire
prestations[].waiting
prestations[].counters
prestations[].waitMinutes
prestations[].str_tpptpsestattente
prestations[].pressure
prestations[].affluence
mis_a_jour_le (version intermédiaire)
file_attente / files_attente (version intermédiaire)
Champs ajoutés :
- str_agecode
- int_ageoperateurs_presents
- int_ageoperateurs_caisse
- int_ageoperateurs_gestionnaire
- int_ageoperateurs_polyvalents
- int_ageoperateurs_sans_famille
- num_agecapacite_caisse
- num_agecapacite_gestionnaire
5. Valeurs des statuts et tendances
- str_agestatus : "Ouvert" ou "Fermé"
- str_ageaffluence : "fluide", "moyenne", "forte", "fermee"
- str_agetrend : "en_amelioration", "stable", "en_degradation"
- str_presaffluence : "fluide", "moyenne", "forte"
str_agelatitude et str_agelongitude restent des chaînes décimales ou null si les coordonnées sont invalides.
6. Type TypeScript frontend
export type AgenceLiveResponse = {
  reponse: "success" | "error";
  message: string;
  dt_updated: string;
  data: AgenceLive[];
};

export type AgenceLive = {
  lg_ageid: string;
  str_agecode: string | null;
  str_agedescription: string | null;
  str_ageville: string | null;
  str_agelocalisation: string | null;
  str_agephone: string | null;
  str_agehours: string;
  str_ageopenuntil: string | null;
  str_agestatus: "Ouvert" | "Fermé";

  int_agetotalwaiting: number;
  int_agewaitminutes: number;

  int_ageoperateurs_presents: number;
  int_ageoperateurs_caisse: number;
  int_ageoperateurs_gestionnaire: number;
  int_ageoperateurs_polyvalents: number;
  int_ageoperateurs_sans_famille: number;

  int_agewaiting_caisse: number;
  int_agewaitminutes_caisse: number;
  num_agecapacite_caisse: number;

  int_agewaiting_gestionnaire: number;
  int_agewaitminutes_gestionnaire: number;
  num_agecapacite_gestionnaire: number;

  str_ageaffluence: "fluide" | "moyenne" | "forte" | "fermee";
  str_agetrend: "en_amelioration" | "stable" | "en_degradation";

  prestations: PrestationLive[];

  str_agelatitude: string | null;
  str_agelongitude: string | null;
};

export type PrestationLive = {
  lg_presid: string;
  str_presname: string | null;
  str_prestype: string | null;
  str_agrtype: string | null;

  int_tppnbrepersavt: number;
  num_prescapaciteguichets: number;
  int_tppestimationattente: number;
  num_prespression: number;
  str_presaffluence: "fluide" | "moyenne" | "forte";
};
7. Actions frontend
8. Remplacer int_agecountersactive par int_ageoperateurs_presents.
9. Afficher int_ageoperateurs_gestionnaire pour le nombre de gestionnaires, et int_ageoperateurs_caisse pour les caissiers.
10. Ne jamais afficher num_agecapacite_* comme un nombre de personnes : c’est une capacité/ETP.
11. Remplacer les champs de temps déjà formatés par les champs int_*minutes et formater côté frontend.
12. Utiliser str_ageville uniquement ; ne plus lire str_agedistrict/str_agecommune.
13. Utiliser les champs plats prestations[].int_* et prestations[].str_presaffluence.
14. Gérer str_agelatitude/str_agelongitude à null et prévoir un fallback carte.
15. Retirer l’usage de start/length si le front les envoyait pour paginer.
16. Validation effectuée
- 75 agences contrôlées, 0 incohérence de totaux.
- Formule des effectifs vérifiée sur les 75 agences.
- Tests admin : 52/52.
- Swagger/OpenAPI et guide frontend mis à jour.
- Gateway relancée ; route publique testée.
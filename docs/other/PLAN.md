
Tu travailles sur le projet React/Vite situé dans :
d:\DOC\Synapse doc\TEMPLATE TICKET EN LIGNE

Deux nouvelles images sont disponibles à la racine de `public/` :
- `/ticket.png`     → représente l'action "Prendre un ticket"
- `/satisfaction.png` → représente l'action "Donner son avis / satisfaction"

Ta mission : remplacer les ANCIENNES icônes Lucide-React utilisées 
pour représenter "ticket" et "satisfaction" par ces nouvelles images,
dans les fichiers suivants uniquement (hors SatisfactionStepRating 
qui gère ses propres images depuis l'API) :

─────────────────────────────────────────────
FICHIER 1 : src/screen/home/HomeExperienceSection.jsx
- Ligne 1 : import `MessageSquareHeart` et `Ticket` depuis lucide-react
- Ligne 55 : <Ticket className="w-5 h-5 sm:w-6 sm:h-6" />
  → Remplacer par : <img src="/ticket.png" alt="Ticket" className="w-6 h-6 sm:w-7 sm:h-7 object-contain" />
- Ligne ~25-39 : bloc satisfaction utilise probablement MessageSquareHeart ou similaire
  → Remplacer par : <img src="/satisfaction.png" alt="Satisfaction" className="w-6 h-6 sm:w-7 sm:h-7 object-contain" />
- Supprimer les imports Lucide devenus inutiles (MessageSquareHeart, Ticket)
  mais garder ceux encore utilisés (Bell, Clock, ArrowRight si présents)

─────────────────────────────────────────────
FICHIER 2 : src/screen/home/HomeHero.jsx
- Ligne 1 : import `Ticket` depuis lucide-react
- Ligne 63 : <Ticket className="w-4 h-4 sm:w-5 sm:h-5" />
  → Remplacer par : <img src="/ticket.png" alt="Ticket" className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
- Supprimer l'import `Ticket` de lucide-react si devenu inutile (garder ArrowRight, Play)

─────────────────────────────────────────────
FICHIER 3 : src/globalComponents/BottomNav.jsx
- Ligne 1 : import `Star` et `Ticket` depuis lucide-react
- Ligne 39 : icon: Star  → changer le rendu pour afficher <img src="/satisfaction.png" ...>
- Ligne 48 : icon: Ticket → changer le rendu pour afficher <img src="/ticket.png" ...>
- Le composant utilise probablement une variable `Icon` pour render. 
  Changer la logique : si l'item a une prop `image`, afficher <img src={item.image} className="w-6 h-6 object-contain" />
  sinon afficher l'icône Lucide classique.
- Dans les items :
    satisfaction → ajouter image: '/satisfaction.png', supprimer icon: Star
    tickets      → ajouter image: '/ticket.png', supprimer icon: Ticket
- Supprimer Star et Ticket des imports Lucide si plus utilisés (garder Home, MapPin, MoreHorizontal)

─────────────────────────────────────────────
FICHIER 4 : src/screen/home/HomeMiniMap.jsx (petits boutons ronds sur la carte)
- Ligne 212 : <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
  → Remplacer par : <img src="/satisfaction.png" alt="Satisfaction" className="w-5 h-5 object-contain" />
- Ligne 230 : <Ticket className="w-4 h-4" />
  → Remplacer par : <img src="/ticket.png" alt="Ticket" className="w-5 h-5 object-contain" />
- Supprimer Star et Ticket des imports Lucide si plus utilisés dans ce fichier
  (garder Map as MapIcon, Clock, Users, Navigation)

─────────────────────────────────────────────
FICHIER 5 : src/globalComponents/AgencyFloatingCard.jsx
- Ligne 84 : iconStart={Ticket} (prop passée à un composant <Button>)
  → Remplacer par : iconStart={null} et ajouter une img avant le texte du bouton
  OU vérifier si le composant Button accepte une prop `imageStart` ou `iconSrc`.
  Si Button n'a pas ce mécanisme, le plus simple : supprimer iconStart et mettre
  l'image manuellement dans le contenu du bouton si possible,
  sinon laisser sans icône pour l'instant et ajouter un commentaire TODO.
- Supprimer l'import `Ticket` de lucide-react si devenu inutile

─────────────────────────────────────────────
FICHIER 6 : src/mocks/servicesMock.js
- Ligne 11 : icon: Ticket  (dans un objet mock)
  → Remplacer par : image: '/ticket.png'
  (supprimer l'import Ticket lucide si présent en tête du fichier)

─────────────────────────────────────────────
RÈGLES IMPORTANTES :
1. Lire chaque fichier AVANT de modifier pour vérifier les lignes exactes.
2. Ne supprimer un import Lucide QUE s'il n'est plus utilisé nulle part dans le fichier.
3. Ne pas modifier SatisfactionStepRating.jsx (il gère ses propres images via API).
4. Ne pas modifier HomeQuickAccess.jsx (déjà mis à jour).
5. Après chaque fichier modifié, noter les changements effectués.
6. Taille des images dans les petits boutons : w-5 h-5 (20px)
   Taille dans les sections/hero : w-6 h-6 à w-7 h-7 (24-28px)
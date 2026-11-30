// Contenu éditorial des pages métiers (gabarit /metiers/[slug]).
// Le libellé et la description courte viennent de la table `metiers`.
export const CONTENU_METIERS: Record<string, { missions: string[]; qualites: string[]; salaire: string }> = {
  serveur: {
    missions: ["Accueillir et installer la clientèle", "Conseiller sur la carte et prendre les commandes", "Assurer le service à table, au bar ou en room service", "Dresser et débarrasser les tables, encaisser"],
    qualites: ["Présentation soignée", "Sourire et sens du service", "Rapidité et mémoire", "Notions d'anglais appréciées"],
    salaire: "100 000 – 150 000 FCFA / mois",
  },
  cuisinier: {
    missions: ["Préparer les plats de la carte et les buffets", "Assurer la mise en place du poste", "Respecter les fiches techniques et les normes HACCP", "Gérer les commandes et les stocks du poste"],
    qualites: ["Maîtrise de la cuisine ivoirienne et internationale", "Rigueur en hygiène", "Résistance au rythme du coup de feu", "Esprit d'équipe en brigade"],
    salaire: "150 000 – 250 000 FCFA / mois",
  },
  receptionniste: {
    missions: ["Accueillir les clients, gérer arrivées et départs", "Traiter les réservations et la facturation", "Renseigner les clients et gérer les réclamations", "Tenir la caisse et le logiciel hôtelier"],
    qualites: ["Excellente expression orale", "Anglais courant souvent exigé", "Calme et diplomatie", "À l'aise avec l'informatique"],
    salaire: "130 000 – 200 000 FCFA / mois",
  },
  "femme-de-chambre": {
    missions: ["Nettoyer et préparer les chambres selon les standards", "Faire les lits et changer le linge", "Réapprovisionner les produits d'accueil", "Signaler les anomalies techniques"],
    qualites: ["Minutie et sens du détail", "Discrétion et honnêteté", "Bonne condition physique", "Ponctualité"],
    salaire: "90 000 – 120 000 FCFA / mois",
  },
  gouvernante: {
    missions: ["Encadrer l'équipe des femmes et valets de chambre", "Contrôler la qualité des chambres et des parties communes", "Organiser les plannings et la lingerie", "Gérer les stocks de produits"],
    qualites: ["Leadership", "Exigence et organisation", "Expérience des étages", "Sens de la formation"],
    salaire: "200 000 – 350 000 FCFA / mois",
  },
  barman: {
    missions: ["Préparer cocktails, boissons chaudes et froides", "Accueillir et conseiller la clientèle du bar", "Gérer les stocks et l'inventaire", "Assurer la propreté du bar"],
    qualites: ["Créativité", "Aisance relationnelle", "Rapidité", "Gestion de caisse"],
    salaire: "110 000 – 170 000 FCFA / mois",
  },
  "commis-de-cuisine": {
    missions: ["Éplucher, découper et préparer les ingrédients", "Assister les cuisiniers pendant le service", "Nettoyer le matériel et les plans de travail", "Réceptionner et ranger les marchandises"],
    qualites: ["Motivation et envie d'apprendre", "Rigueur en hygiène", "Endurance", "Esprit d'équipe"],
    salaire: "70 000 – 100 000 FCFA / mois",
  },
  patissier: {
    missions: ["Réaliser desserts, entremets et viennoiseries", "Préparer les buffets sucrés du petit-déjeuner", "Respecter les recettes et les grammages", "Entretenir le laboratoire"],
    qualites: ["Précision", "Créativité et sens esthétique", "Organisation", "Lever matinal"],
    salaire: "140 000 – 220 000 FCFA / mois",
  },
  "maitre-d-hotel": {
    missions: ["Organiser et superviser le service en salle", "Accueillir la clientèle VIP", "Encadrer et former les serveurs", "Gérer les réservations et le placement"],
    qualites: ["Leadership", "Excellente présentation", "Maîtrise des arts de la table", "Anglais professionnel"],
    salaire: "250 000 – 400 000 FCFA / mois",
  },
  "bagagiste-voiturier": {
    missions: ["Accueillir les clients à l'entrée de l'établissement", "Prendre en charge les bagages", "Garer et restituer les véhicules", "Renseigner les clients sur la ville"],
    qualites: ["Courtoisie", "Permis de conduire (voiturier)", "Bonne condition physique", "Ponctualité"],
    salaire: "80 000 – 110 000 FCFA / mois",
  },
};

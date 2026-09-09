/**
 * Métadonnées SEO des quatre pôles de formation, utilisées par la route
 * catch-all (src/routes/$.tsx) pour générer des titres, descriptions et
 * données structurées Course/ItemList précises pour chaque pôle, au lieu
 * de deviner un texte à partir du slug de l'URL.
 */

export const POLES_SEO = {
  hebergement: {
    title: 'Pôle Hébergement',
    description:
      "Maîtrisez l'art de l'étage : propreté irréprochable, confort des résidents, gestion des stocks et supervision d'équipe selon les standards hôteliers internationaux.",
    roles: ['Gouvernante générale', 'Valet / Femme de chambre', "Équipiers d'étage / Agent sanitaire"],
    seoTitle: "Formation Gouvernante & Métiers de l'Étage | Voomnet Formation",
    seoDescription:
      "Formez-vous aux métiers de l'étage en Côte d'Ivoire : gouvernante générale, valet, femme de chambre et équipier d'étage. Normes internationales à Abidjan.",
    keywords:
      "formation gouvernante générale Abidjan, femme de chambre Côte d'Ivoire, agent sanitaire hôtellerie, métiers de l'étage",
  },
  restauration: {
    title: 'Pôle Restauration',
    description:
      "Maîtrisez l'art culinaire, le service en salle, l'accueil client et l'art du bar pour exceller dans la restauration hôtelière, la haute gastronomie et la mixologie.",
    roles: ["Serveur / Hôtesse d'accueil", "Maître d'hôtel", 'Commis de cuisine', 'Bar / Mixology'],
    seoTitle: 'Formation Cuisine, Service & Bar Abidjan | Voomnet Formation',
    seoDescription:
      "Devenez commis de cuisine, maître d'hôtel, serveur ou barman mixologue. Formation pratique certifiante de haute gastronomie partout en Côte d'Ivoire.",
    keywords: "formation cuisine Abidjan, cours de mixologie Côte d'Ivoire, devenir maître d'hôtel, serveur hôtesse d'accueil",
  },
  reception: {
    title: 'Pôle Réception / Réservation',
    description:
      "Devenez l'ambassadeur de l'établissement : accueil, conciergerie, réservation, facturation et gestion des séjours d'exception.",
    roles: ["Réceptionniste et Agent d'accueil", 'Audit de Nuit', 'Concierge et Responsable Client'],
    seoTitle: "Formation Réceptionniste & Conciergerie d'Hôtel | Voomnet Formation",
    seoDescription:
      "Devenez réceptionniste, agent d'accueil, auditeur de nuit ou concierge d'hôtel en Côte d'Ivoire. Maîtrisez la relation client et la facturation.",
    keywords: "formation réceptionniste Côte d'Ivoire, night auditor Abidjan, concierge d'hôtel formation, agent d'accueil",
  },
  langues: {
    title: 'Pôle Langues & Communication',
    description:
      "Maîtrisez l'anglais hôtelier et professionnel indispensable pour évoluer dans l'hôtellerie internationale et la restauration de luxe.",
    roles: ['Anglais Professionnel du Tourisme et de l\'Hôtellerie'],
    seoTitle: "Anglais Professionnel du Tourisme & de l'Hôtellerie | Voomnet Formation",
    seoDescription:
      "Maîtrisez l'anglais de l'hôtellerie internationale en Côte d'Ivoire. Formation intensive et certifiante accessible à Abidjan pour propulser votre profil.",
    keywords: "anglais hôtelier Côte d'Ivoire, anglais du tourisme Abidjan, anglais professionnel communication",
  },
};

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
    roles: ["Directeur d'Hôtel", 'Gouvernant / Gouvernante', 'Valet / Femme de chambre'],
    seoTitle: "Formation Gouvernante & Métiers de l'Étage | Voomnet Formation",
    seoDescription:
      "Formez-vous aux métiers de l'hébergement en Côte d'Ivoire : directeur d'hôtel, gouvernant, gouvernante, valet et femme de chambre.",
    keywords:
      "formation gouvernante générale Abidjan, femme de chambre Côte d'Ivoire, agent sanitaire hôtellerie, métiers de l'étage",
  },
  restauration: {
    title: 'Pôle Restauration',
    description:
      "Maîtrisez l'art culinaire, le service en salle, l'accueil client et l'art du bar pour exceller dans la restauration hôtelière, la haute gastronomie et la mixologie.",
    roles: ['Directeur de Restauration', "Maître d'hôtel", 'Serveur', 'Barman / Barmaid', 'Cuisine'],
    seoTitle: 'Formation Cuisine, Service & Bar Abidjan | Voomnet Formation',
    seoDescription:
      "Formez-vous à la direction de restauration, au métier de maître d'hôtel, au service, au bar ou à la cuisine en Côte d'Ivoire.",
    keywords: "formation cuisine Abidjan, cours de mixologie Côte d'Ivoire, devenir maître d'hôtel, serveur hôtesse d'accueil",
  },
  reception: {
    title: 'Pôle Réception / Réservation',
    description:
      "Devenez l'ambassadeur de l'établissement : accueil, réservation, facturation et audit de nuit.",
    roles: ['Réceptionniste', 'Audit de Nuit'],
    seoTitle: "Formation Réceptionniste & Audit de Nuit | Voomnet Formation",
    seoDescription:
      "Devenez réceptionniste ou auditeur de nuit en Côte d'Ivoire. Maîtrisez la relation client, les réservations et la facturation.",
    keywords: "formation réceptionniste Côte d'Ivoire, night auditor Abidjan, concierge d'hôtel formation, agent d'accueil",
  },
};

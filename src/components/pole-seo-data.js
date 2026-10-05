/**
 * Métadonnées SEO des pôles de formation, utilisées par la route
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
      "École hôtelière à Abidjan : formation gouvernante hôtel, gestion hôtelière, directeur d'hôtel, valet et femme de chambre. Formation qualifiante en hôtellerie en Côte d'Ivoire.",
    keywords:
      "formation gouvernante générale Abidjan, formation gouvernante hôtel, gestion hôtelière, formation en gestion hôtelière, école hôtelière Abidjan, femme de chambre Côte d'Ivoire, métiers de l'étage",
  },
  restauration: {
    title: 'Pôle Restauration',
    description:
      "Maîtrisez l'art culinaire, le service en salle, l'accueil client et l'art du bar pour exceller dans la restauration hôtelière, la haute gastronomie et la mixologie.",
    roles: ['Directeur de Restauration', "Maître d'hôtel", 'Serveur', 'Barman / Barmaid', 'Cuisinier'],
    seoTitle: 'Formation Cuisine, Service & Bar Abidjan | Voomnet Formation',
    seoDescription:
      "École de cuisine et de restauration à Abidjan : formation hôtellerie restauration, cuisinier, barman, serveur, maître d'hôtel et management restauration en Côte d'Ivoire.",
    keywords:
      "formation cuisine Abidjan, école de cuisine Abidjan Cocody, école de restauration, formation restauration, formation hôtellerie restauration, CAP cuisine adulte, formation barman, cours de barman, formation management restauration, formation gérant restaurant, restauration collective, maître hôtelier",
  },
  reception: {
    title: 'Pôle Réception / Réservation',
    description:
      "Devenez l'ambassadeur de l'établissement : accueil, réservation, facturation et audit de nuit.",
    roles: ['Réceptionniste', 'Audit de Nuit'],
    seoTitle: "Formation Réceptionniste & Audit de Nuit | Voomnet Formation",
    seoDescription:
      "Formation réceptionniste hôtel à Abidjan : accueil, réservation, facturation et audit de nuit. Formation hôtellerie réceptionniste qualifiante en Côte d'Ivoire.",
    keywords:
      "formation réceptionniste, formation réceptionniste hôtel, réceptionniste hôtel formation, formation pour réceptionniste hôtel, formation hôtellerie réceptionniste, audit de nuit Abidjan, réservation hôtelière",
  },
  'langues-communication': {
    title: 'Pôle Langues & Communication',
    description:
      "Développez un anglais professionnel adapté au tourisme et à l'hôtellerie, du niveau débutant au niveau professionnel.",
    roles: ["Anglais Professionnel du Tourisme et de l'Hôtellerie"],
    seoTitle: "Anglais Professionnel Tourisme & Hôtellerie | Voomnet Formation",
    seoDescription:
      "Anglais professionnel pour la formation en tourisme et hôtellerie à Abidjan : du niveau débutant au niveau professionnel, hospitality training en Côte d'Ivoire.",
    keywords:
      "anglais professionnel tourisme Abidjan, anglais hôtellerie Côte d'Ivoire, formation en tourisme et hôtellerie, hospitality training, hospitality school, cours anglais débutant intermédiaire professionnel",
  },
};

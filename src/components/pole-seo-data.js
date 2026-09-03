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
  },
  restauration: {
    title: 'Pôle Restauration',
    description:
      "Maîtrisez l'art culinaire, le service en salle, l'accueil client et l'art du bar pour exceller dans la restauration hôtelière, la haute gastronomie et la mixologie.",
    roles: ["Serveur / Hôtesse d'accueil", "Maître d'hôtel", 'Commis de cuisine', 'Bar / Mixology'],
  },
  reception: {
    title: 'Pôle Réception / Réservation',
    description:
      "Devenez l'ambassadeur de l'établissement : accueil, conciergerie, réservation, facturation et gestion des séjours d'exception.",
    roles: ["Réceptionniste et Agent d'accueil", 'Audit de Nuit', 'Concierge et Responsable Client'],
  },
  langues: {
    title: 'Pôle Langues & Communication',
    description:
      "Maîtrisez l'anglais hôtelier et professionnel indispensable pour évoluer dans l'hôtellerie internationale et la restauration de luxe.",
    roles: ['Anglais Professionnel du Tourisme et de l\'Hôtellerie'],
  },
};

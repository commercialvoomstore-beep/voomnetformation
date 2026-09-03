/**
 * Métadonnées SEO des fiches métiers publiées sur /metier/:slug.
 * Les identifiants correspondent exactement aux slugs de rôles utilisés
 * dans SiteApp.jsx (POLES[].roles[].id), pas à ceux de metiers-data.js qui
 * servent les listings "Formations par métier" (/metiers/*).
 * Utilisé par la route catch-all (src/routes/$.tsx) pour générer des
 * meta title/description fidèles et des schémas Course/JSON-LD précis.
 */

export const METIER_SEO = {
  gouvernante: {
    title: 'Gouvernante générale',
    pole: 'Pôle Hébergement',
    shortDesc:
      "Responsable suprême de la propreté, du standing et de l'organisation des étages en hôtellerie internationale.",
    price: 499000,
  },
  'valet-femme-chambre': {
    title: 'Valet / Femme de chambre',
    pole: 'Pôle Hébergement',
    shortDesc: "Artisans de la propreté, du confort et de la mise en valeur des chambres selon les standards internationaux.",
    price: 299000,
  },
  'equipier-etage': {
    title: "Équipiers d'étage / Agent sanitaire",
    pole: 'Pôle Hébergement',
    shortDesc: "Garants de la propreté des grands espaces, de la désinfection et de la sécurité sanitaire en hôtellerie.",
    price: 299000,
  },
  'serveur-hotesse': {
    title: "Serveur / Hôtesse d'accueil",
    pole: 'Pôle Restauration',
    shortDesc: "Visage souriant et efficace du service client, de l'accueil au paiement en salle.",
    price: 299000,
  },
  'maitre-hotel': {
    title: "Maître d'hôtel",
    pole: 'Pôle Restauration',
    shortDesc: "Superviseur de l'accueil et du service en salle, garant de l'expérience client haut de gamme.",
    price: 499000,
  },
  'commis-cuisine': {
    title: 'Commis de cuisine',
    pole: 'Pôle Restauration',
    shortDesc: "Porte d'entrée vers les grandes brigades culinaires et la haute gastronomie.",
    price: 399000,
  },
  'bar-mixology': {
    title: 'Bar / Mixology',
    pole: 'Pôle Restauration',
    shortDesc: "Art du service au bar, de la mixologie et du service responsable des boissons.",
    price: 399000,
  },
  receptionniste: {
    title: "Réceptionniste et Agent d'accueil",
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Premier et dernier sourire de l'hôtel, maître de l'accueil et de l'administratif.",
    price: 299000,
  },
  'audit-nuit': {
    title: 'Audit de Nuit',
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Clôture comptable, sécurité nocturne et traitement des demandes urgentes en hôtellerie.",
    price: 299000,
  },
  concierge: {
    title: 'Concierge et Responsable Client',
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Créateur d'expériences sur-mesure pour une clientèle exigeante en hôtellerie de luxe.",
    price: 299000,
  },
  'anglais-tourisme-hotellerie': {
    title: "Anglais Professionnel du Tourisme et de l'Hôtellerie",
    pole: 'Pôle Langues & Communication',
    shortDesc: "Programme intensif et progressif : des bases de la langue à la spécialisation hôtelière.",
    price: null,
  },
};

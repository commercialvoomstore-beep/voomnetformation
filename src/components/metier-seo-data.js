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
    seoTitle: 'Formation Gouvernante Hôtellerie Restauration - Abidjan',
    seoDescription:
      "Formation gouvernante générale Abidjan : gestion hôtelière, nettoyage professionnel, service client, protocole étiquette. Certificat reconnu, stages hôtels. Inscrivez-vous !",
    keywords: "formation gouvernante générale Abidjan, gouvernante hôtel Côte d'Ivoire, gestion équipe d'étage, standards hôteliers de luxe",
  },
  'valet-femme-chambre': {
    title: 'Valet / Femme de chambre',
    pole: 'Pôle Hébergement',
    shortDesc: "Artisans de la propreté, du confort et de la mise en valeur des chambres selon les standards internationaux.",
    price: 299000,
    seoTitle: "Formation Valet Femme de Chambre - Côte d'Ivoire",
    seoDescription:
      "Formation valet femme de chambre à Abidjan : 100% concrète, maîtrisez entretien étages, gestion chambres, hygiène. Stages garantis. Inscrivez-vous dès maintenant !",
    keywords: "formation valet de chambre Abidjan, femme de chambre Côte d'Ivoire, nettoyage professionnel hôtel, entretien chambre d'hôtel",
  },
  'equipier-etage': {
    title: "Équipiers d'étage / Agent sanitaire",
    pole: 'Pôle Hébergement',
    shortDesc: "Garants de la propreté des grands espaces, de la désinfection et de la sécurité sanitaire en hôtellerie.",
    price: 299000,
    seoTitle: "Formation Équipier d'Étage / Agent Sanitaire - Côte d'Ivoire",
    seoDescription:
      "Formation équipier d'étage agent sanitaire Côte d'Ivoire : gestion étages, nettoyage professionnel, hygiène stricte, protocole service. Certificat reconnu, stages hôtels. Inscrivez-vous !",
    keywords: "formation équipier d'étage Abidjan, agent sanitaire hôtellerie, hygiène CHR Côte d'Ivoire, propreté parties communes hôtel",
  },
  'serveur-hotesse': {
    title: "Serveur / Hôtesse d'accueil",
    pole: 'Pôle Restauration',
    shortDesc: "Visage souriant et efficace du service client, de l'accueil au paiement en salle.",
    price: 299000,
    seoTitle: "Formation Serveur et Hôtesse d'Accueil - Côte d'Ivoire",
    seoDescription:
      "Formation professionnelle Serveur et Hôtesse d'Accueil à Abidjan et partout en Côte d'Ivoire. Compétences recherchées, stage assuré. Rejoignez-nous.",
    keywords: "formation serveur Abidjan, hôtesse d'accueil restaurant Côte d'Ivoire, technique de service en salle, prise de commande",
  },
  'maitre-hotel': {
    title: "Maître d'hôtel",
    pole: 'Pôle Restauration',
    shortDesc: "Superviseur de l'accueil et du service en salle, garant de l'expérience client haut de gamme.",
    price: 499000,
    seoTitle: "Formation Hôtellerie Restauration Abidjan | Maître d'Hôtel",
    seoDescription:
      "Devenez maître d'hôtel à Abidjan : meilleures formation et certificat reconnu. Inscrivez-vous.",
    keywords: "formation maître d'hôtel Abidjan, devenir maître d'hôtel Côte d'Ivoire, gestion de salle restaurant, accueil VIP art de la table",
  },
  'commis-cuisine': {
    title: 'Commis de cuisine',
    pole: 'Pôle Restauration',
    shortDesc: "Porte d'entrée vers les grandes brigades culinaires et la haute gastronomie.",
    price: 399000,
    seoTitle: 'Formation Commis de Cuisine Abidjan | Voomnet Formation',
    seoDescription:
      "Formez-vous au métier de commis de cuisine à Abidjan. Une formation accessible à tous, encadrée par des professionnels pour maîtriser les bases du métier.",
    keywords: "formation commis de cuisine Abidjan, école de cuisine Côte d'Ivoire, haute gastronomie ivoirienne, stage garanti cuisine",
  },
  'bar-mixology': {
    title: 'Bar / Mixology',
    pole: 'Pôle Restauration',
    shortDesc: "Art du service au bar, de la mixologie et du service responsable des boissons.",
    price: 399000,
    seoTitle: 'Formation Barman & Mixologie Abidjan | Voomnet Formation',
    seoDescription:
      "Trouvez la meilleure formation barman et mixologie à Abidjan. Devenez un expert des cocktails grâce à nos cours et certifiants en Côte d'Ivoire.",
    keywords: "formation barman Abidjan, cours de mixologie Côte d'Ivoire, technique de cocktails, gestion de bar de luxe",
  },
  receptionniste: {
    title: "Réceptionniste et Agent d'accueil",
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Premier et dernier sourire de l'hôtel, maître de l'accueil et de l'administratif.",
    price: 299000,
    seoTitle: "Formation Réceptionniste & agent d'Accueil à Abidjan",
    seoDescription:
      "Formez-vous aux métiers de Réceptionniste et Agent d'accueil à Abidjan. Obtenez une certification internationale.",
    keywords: "formation réceptionniste Abidjan, agent d'accueil hôtel Côte d'Ivoire, logiciel de réservation hôtelier, facturation check-in",
  },
  'audit-nuit': {
    title: 'Audit de Nuit',
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Clôture comptable, sécurité nocturne et traitement des demandes urgentes en hôtellerie.",
    price: 299000,
    seoTitle: 'Formation Auditeur de Nuit (Night Auditor) | Voomnet Formation CI',
    seoDescription:
      "Devenez agent d'audit de nuit en hôtellerie à Abidjan. Formation pratique : comptabilité nocturne, clôture des caisses et sécurité des clients.",
    keywords: "formation night auditor Abidjan, audit de nuit hôtellerie Côte d'Ivoire, comptabilité nocturne hôtel, sécurité clients hôtel",
  },
  concierge: {
    title: 'Concierge et Responsable Client',
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Créateur d'expériences sur-mesure pour une clientèle exigeante en hôtellerie de luxe.",
    price: 299000,
    seoTitle: 'Formation Concierge & Responsable Client | Voomnet Formation',
    seoDescription:
      "Devenez concierge d'hôtel ou responsable client en Côte d'Ivoire. Maîtrisez la conciergerie de luxe, les relations publiques et la fidélisation.",
    keywords: "formation concierge d'hôtel Abidjan, responsable client hôtellerie Côte d'Ivoire, conciergerie de luxe, relations publiques hôtel",
  },
  'anglais-tourisme-hotellerie': {
    title: "Anglais Professionnel du Tourisme et de l'Hôtellerie",
    pole: 'Pôle Langues & Communication',
    shortDesc: "Programme intensif et progressif : des bases de la langue à la spécialisation hôtelière.",
    price: null,
    seoTitle: "Anglais Professionnel du Tourisme & de l'Hôtellerie | Voomnet Formation",
    seoDescription:
      "Maîtrisez l'anglais de l'hôtellerie internationale en Côte d'Ivoire. Formation intensive et certifiante accessible à Abidjan pour propulser votre profil.",
    keywords: "anglais hôtelier Côte d'Ivoire, anglais du tourisme Abidjan, anglais professionnel communication, cours d'anglais hôtellerie",
  },
};

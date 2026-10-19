/**
 * Métadonnées SEO des fiches métiers publiées sur /metier/:slug.
 * Les identifiants correspondent exactement aux slugs de rôles utilisés
 * dans SiteApp.jsx (POLES[].roles[].id), pas à ceux de metiers-data.js qui
 * servent les listings "Formations par métier" (/metiers/*).
 * Utilisé par la route catch-all (src/routes/$.tsx) pour générer des
 * meta title/description fidèles et des schémas Course/JSON-LD précis.
 */

export const METIER_SEO = {
  'directeur-hotel': {
    title: "Directeur d'Hôtel",
    pole: 'Pôle Hébergement',
    shortDesc: "Direction stratégique, management des équipes et pilotage de la performance d'un établissement hôtelier.",
    price: 799000,
    seoTitle: "École de Formation Management Hôtelier à Abidjan",
    seoDescription: "Devenez directeur d'hôtel à Abidjan, Côte d'Ivoire. Formation en management hôtelier et restauration : gestion, stratégie, stage. Inscrivez-vous.",
    keywords: "formation directeur hôtel Abidjan, gestion hôtelière, formation en gestion hôtelière, gestion hôtelière et restauration, école hôtelière Abidjan",
  },
  gouvernante: {
    title: 'Gouvernante générale',
    pole: 'Pôle Hébergement',
    shortDesc:
      "Responsable suprême de la propreté, du standing et de l'organisation des étages en hôtellerie internationale.",
    price: 499000,
    seoTitle: "École de Formation Gouvernante d'Hôtel à Abidjan",
    seoDescription: "Devenez gouvernant(e) d'hôtel à Abidjan, Côte d'Ivoire. Formation en management des étages : gestion d'équipe, contrôle qualité, hygiène. Inscrivez-vous.",
    keywords: "formation gouvernante générale Abidjan, formation gouvernante hôtel, gouvernante hôtel Côte d'Ivoire, formation hôtelière, gestion équipe d'étage",
  },
  'valet-femme-chambre': {
    title: 'Valet / Femme de chambre',
    pole: 'Pôle Hébergement',
    shortDesc: "Artisans de la propreté, du confort et de la mise en valeur des chambres selon les standards internationaux.",
    price: 299000,
    seoTitle: "École de Formation Valet et Femme de Chambre à Abidjan",
    seoDescription: "Devenez valet ou femme de chambre à Abidjan, Côte d'Ivoire. Formation pratique aux métiers des étages : nettoyage, hygiène, stage en hôtel. Inscrivez-vous.",
    keywords: "formation valet de chambre Abidjan, femme de chambre Côte d'Ivoire, nettoyage professionnel hôtel, entretien chambre d'hôtel",
  },
  'directeur-restaurant': {
    title: 'Directeur de Restauration',
    pole: 'Pôle Restauration',
    shortDesc: "Pilotage financier, management des équipes et développement commercial d'un établissement de restauration.",
    price: 699000,
    seoTitle: "École de Formation Directeur de Restauration à Abidjan",
    seoDescription: "Devenez directeur de restauration à Abidjan, Côte d'Ivoire. Formation en management de la restauration : gestion des coûts, qualité, pilotage d'équipes.",
    keywords: "formation directeur restauration Abidjan, formation management restauration, formation gérant restaurant, restaurant management training programs, formation restauration collective",
  },
  'serveur-hotesse': {
    title: "Serveur",
    pole: 'Pôle Restauration',
    shortDesc: "Visage souriant et efficace du service client, de l'accueil au paiement en salle.",
    price: 299000,
    seoTitle: "École de Formation Serveur / Serveuse à Abidjan",
    seoDescription: "Devenez serveur ou serveuse à Abidjan, Côte d'Ivoire. Formation pratique au service en salle : accueil, prise de commande, service des mets, stage.",
    keywords: "formation serveur Abidjan, hôtesse d'accueil restaurant Côte d'Ivoire, technique de service en salle, prise de commande",
  },
  'maitre-hotel': {
    title: "Maître d'hôtel",
    pole: 'Pôle Restauration',
    shortDesc: "Superviseur de l'accueil et du service en salle, garant de l'expérience client haut de gamme.",
    price: 499000,
    seoTitle: "École de Formation Maître d'Hôtel à Abidjan",
    seoDescription: "Devenez maître d'hôtel à Abidjan, Côte d'Ivoire. Formation en direction de salle : organisation du service, accueil, gestion d'équipe, stage.",
    keywords: "formation maître d'hôtel Abidjan, maître hôtelier, formation hôtellerie restauration, devenir maître d'hôtel Côte d'Ivoire, gestion de salle restaurant, accueil VIP art de la table",
  },
  cuisinier: {
    title: 'Cuisinier',
    pole: 'Pôle Restauration',
    shortDesc: "Porte d'entrée vers les grandes brigades culinaires et la haute gastronomie.",
    price: 499000,
    seoTitle: "École de Formation Cuisinier Professionnel à Abidjan",
    seoDescription: "Devenez cuisinier à Abidjan, Côte d'Ivoire. Formation pratique en cuisine professionnelle : techniques culinaires, hygiène, travail en brigade, stage.",
    keywords: "formation cuisine Abidjan, école de cuisine Abidjan Cocody, école de formation cuisine Abidjan, cours de cuisine Abidjan, CAP cuisine adulte, formation chef cuisinier pour adulte, formation en cuisine et pâtisserie, école de cuisine prix en Côte d'Ivoire",
  },
  'bar-mixology': {
    title: 'Barman / Barmaid',
    pole: 'Pôle Restauration',
    shortDesc: "Art du service au bar, de la mixologie et du service responsable des boissons.",
    price: 399000,
    seoTitle: "École de Formation Barman / Barmaid à Abidjan",
    seoDescription: "Devenez barman ou barmaid à Abidjan, Côte d'Ivoire. Formation pratique : cocktails, techniques de bar, service client, hygiène, stage. Inscrivez-vous.",
    keywords: "formation barman Abidjan, barman formation, cours de barman, cours de mixologie Côte d'Ivoire, technique de cocktails, gestion de bar de luxe",
  },
  receptionniste: {
    title: "Audit de Nuit / Réceptionniste",
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Premier et dernier sourire de l'hôtel de jour, clôture comptable et sécurité nocturne.",
    price: 299000,
    seoTitle: "École de Formation Réceptionniste d'Hôtel à Abidjan",
    seoDescription: "Devenez réceptionniste d'hôtel à Abidjan, Côte d'Ivoire. Formation accueil, relation client et anglais hôtelier, avec cours et stage.",
    keywords: "formation réceptionniste Abidjan, formation réceptionniste hôtel, réceptionniste hôtel formation, formation pour réceptionniste hôtel, réceptionniste, agent d'accueil hôtel Côte d'Ivoire, logiciel de réservation hôtelier, facturation check-in",
  },
  'audit-nuit': {
    title: "Audit de Nuit / Réceptionniste",
    pole: 'Pôle Réception / Réservation',
    shortDesc: "Premier et dernier sourire de l'hôtel de jour, clôture comptable et sécurité nocturne.",
    price: 299000,
    seoTitle: "École de Formation Audit de Nuit / Réceptionniste à Abidjan",
    seoDescription: "Devenez réceptionniste et auditeur de nuit à Abidjan, Côte d'Ivoire. Formation accueil, réservation, facturation, clôture comptable et sécurité nocturne, avec cours et stage. Inscrivez-vous.",
    keywords: "formation réceptionniste Abidjan, formation réceptionniste hôtel, formation night auditor Abidjan, audit de nuit hôtellerie Côte d'Ivoire, agent d'accueil hôtel Côte d'Ivoire, comptabilité nocturne hôtel, facturation check-in",
  },
  'anglais-tourisme-hotellerie': {
    title: "Anglais du tourisme et de l'hôtellerie — parcours en 3 niveaux",
    pole: 'Pôle Langues & Communication',
    shortDesc: "Anglais métier progressif, du niveau débutant à la communication professionnelle avec une clientèle internationale.",
    seoTitle: "Anglais Tourisme & Hôtellerie — 3 niveaux | Voomnet Formation",
    seoDescription:
      "Apprenez l'anglais professionnel du tourisme et de l'hôtellerie à Abidjan : niveaux débutant, intermédiaire et professionnel.",
    keywords: "anglais tourisme Abidjan, anglais hôtellerie Côte d'Ivoire, formation anglais professionnel tourisme",
  },
  'anglais-debutant': {
    title: 'Bases de la langue anglaise — niveau débutant',
    pole: 'Pôle Langues & Communication',
    shortDesc: "Acquérez les bases essentielles de l’anglais et gagnez en confiance à l’oral comme à l’écrit.",
    price: 199000,
    seoTitle: 'Formation Anglais Débutant à Abidjan | Voomnet Formation',
    seoDescription: "Apprenez les bases de l’anglais à Abidjan : vocabulaire essentiel, grammaire, compréhension et expression orale. Formation à 199 000 FCFA.",
    keywords: "formation anglais débutant Abidjan, cours anglais débutant Côte d'Ivoire, bases langue anglaise",
  },
  'anglais-intermediaire': {
    title: 'Consolidation avant la spécialisation touristique — niveau intermédiaire',
    pole: 'Pôle Langues & Communication',
    shortDesc: "Consolidez votre anglais général avant d’aborder les situations professionnelles du tourisme et de l’hôtellerie.",
    price: 199000,
    seoTitle: 'Formation Anglais Intermédiaire à Abidjan | Voomnet Formation',
    seoDescription: "Renforcez votre anglais à Abidjan avant la spécialisation touristique : compréhension, expression et vocabulaire professionnel. Tarif 199 000 FCFA.",
    keywords: "formation anglais intermédiaire Abidjan, anglais tourisme Côte d'Ivoire, cours anglais professionnel",
  },
};

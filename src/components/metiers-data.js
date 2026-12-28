import poleHebergementImgFile from '@/assets/formations/pole-hebergement.jpg';
const poleHebergementImg = poleHebergementImgFile.src;
import directeurHotelImgFile from '@/assets/formations/directeur-hotel.jpg';
const directeurHotelImg = directeurHotelImgFile.src;
import roleDirecteurRestaurantImgFile from '@/assets/formations/role-directeur-restaurant.jpg';
const roleDirecteurRestaurantImg = roleDirecteurRestaurantImgFile.src;
import roleGouvernanteImgFile from '@/assets/formations/role-gouvernante.jpg';
const roleGouvernanteImg = roleGouvernanteImgFile.src;
import roleMaitreHotelImgFile from '@/assets/formations/role-maitre-hotel.jpg';
const roleMaitreHotelImg = roleMaitreHotelImgFile.src;
import roleValetFemmeChambreImgFile from '@/assets/formations/role-valet-femme-chambre.jpg';
const roleValetFemmeChambreImg = roleValetFemmeChambreImgFile.src;
import roleBarMixologyImgFile from '@/assets/formations/role-bar-mixology.jpg';
const roleBarMixologyImg = roleBarMixologyImgFile.src;
import roleServeurHotesseImgFile from '@/assets/formations/role-serveur-hotesse.jpg';
const roleServeurHotesseImg = roleServeurHotesseImgFile.src;
import roleAuditNuitImgFile from '@/assets/formations/role-audit-nuit.jpg';
const roleAuditNuitImg = roleAuditNuitImgFile.src;
import roleChefCuisineImgFile from '@/assets/formations/role-chef-cuisine.jpg';
const roleChefCuisineImg = roleChefCuisineImgFile.src;
import roleAnglaisTourismeImgFile from '@/assets/formations/role-anglais-tourisme.jpg';
const roleAnglaisTourismeImg = roleAnglaisTourismeImgFile.src;

/** Catalogue unique des formations par métier. */

const byPriceAsc = (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity);

export const MANAGER_METIERS = [
  {
    id: 'directeur-hotel',
    title: 'Directeur d’Hôtel',
    category: 'manager',
    shortDesc: 'Le pilote stratégique de la performance et de l’excellence d’un établissement hôtelier.',
    longDesc: 'Le Directeur d’Hôtel est le capitaine du navire : il définit la vision de l’établissement, orchestre l’ensemble des services (hébergement, restauration, réception, maintenance) et engage sa responsabilité sur la rentabilité, la réputation et la satisfaction client. Cette formation de haut niveau vous transmet les compétences de direction exigées par les groupes hôteliers internationaux : pilotage financier et budgétaire, stratégie commerciale et revenue management, management d’équipes pluridisciplinaires, gestion de la qualité et des normes de classification, relations avec les propriétaires et les partenaires. À travers des études de cas réels, des simulations de direction et un stage en établissement partenaire, vous apprendrez à prendre des décisions stratégiques, à fédérer vos équipes et à faire d’un hôtel une référence d’excellence en Afrique de l’Ouest et à l’international.',
    image: directeurHotelImg,
    sections: [
      'Direction stratégique : vision, positionnement et plan de développement de l’établissement',
      'Pilotage financier : budgets, indicateurs de performance (RevPAR, GOP), contrôle de gestion',
      'Revenue management et stratégie commerciale : tarification, distribution, fidélisation',
      'Management et leadership : recrutement, motivation et développement des équipes',
      'Qualité et standards : audits internes, classification hôtelière, expérience client',
      'Relations institutionnelles : propriétaires, groupes, partenaires et autorités',
    ],
    debouches: [
      'Directeur ou directeur adjoint d’hôtel 3 à 5 étoiles',
      'Directeur de résidence, de resort ou de lodge de luxe',
      'Consultant en gestion hôtelière',
      'Évolution vers des postes de direction régionale dans les groupes internationaux',
    ],
    price: 799000,
  },
  {
    id: 'directeur-restaurant',
    title: 'Directeur de Restauration',
    category: 'manager',
    shortDesc: 'Le stratège qui pilote la performance globale et l’image d’un restaurant.',
    longDesc: 'Le Directeur de Restauration est le garant de la rentabilité, de la qualité de service et de l’image de marque de l’établissement. Véritable entrepreneur, il pilote les équipes de salle et de cuisine, négocie avec les fournisseurs, construit l’offre culinaire et développe la clientèle. Cette formation vous donne une maîtrise complète de la gestion d’un restaurant : élaboration des cartes et calcul des coûts matières, gestion des achats et des stocks, management des brigades, marketing gastronomique, hygiène et conformité réglementaire. Grâce à des mises en situation professionnelles et un stage en restauration haut de gamme, vous serez capable de reprendre ou de créer un établissement rentable, d’en fidéliser la clientèle et d’en faire une adresse incontournable.',
    image: roleDirecteurRestaurantImg,
    sections: [
      'Stratégie commerciale : positionnement, carte, politique tarifaire et fidélisation',
      'Gestion financière : coûts matières, marges, seuil de rentabilité et reporting',
      'Achats et logistique : négociation fournisseurs, gestion des stocks et des pertes',
      'Management des équipes de salle et de cuisine : plannings, formation, motivation',
      'Marketing gastronomique : image de marque, réseaux sociaux, partenariats',
      'Hygiène, sécurité alimentaire et conformité réglementaire (HACCP)',
    ],
    debouches: [
      'Directeur de restaurant, de brasserie ou de restauration d’hôtel',
      'Responsable de plusieurs points de vente (restauration collective ou commerciale)',
      'Créateur ou repreneur de restaurant',
      'Consultant en développement de concepts de restauration',
    ],
    price: 699000,
  },
  {
    id: 'gouvernante',
    title: 'Gouvernant / Gouvernante',
    category: 'manager',
    shortDesc: 'Le responsable de la propreté, du standing et de l’organisation des étages.',
    longDesc: 'Le Gouvernant ou la Gouvernante générale est le garant invisible mais essentiel du confort du client : rien ne doit jamais manquer, tout doit être impeccable. Cette formation vous apprend à diriger le service des étages avec l’exigence des grands hôtels : coordination des valets et femmes de chambre, établissement des plannings, inspection minutieuse des chambres et suites, gestion des stocks de linge et de produits d’entretien, application stricte des normes d’hygiène et de sécurité. Vous développerez également le sens du détail, la discrétion et la réactivité qui font la réputation des établissements haut de gamme. À l’issue du parcours, vous serez prêt(e) à prendre la responsabilité d’un service d’étage dans un hôtel 4 ou 5 étoiles, en Afrique de l’Ouest comme à l’international.',
    image: roleGouvernanteImg,
    sections: [
      'Organisation et supervision du service d’étage : plannings, répartition des chambres',
      'Contrôle qualité : inspection des chambres et suites selon les check-lists internationales',
      'Gestion des stocks : linge, produits d’entretien, matériel et inventaires',
      'Normes d’hygiène et de sécurité : protocoles, produits, gestion des déchets',
      'Management d’équipe : recrutement, formation et évaluation du personnel d’étage',
      'Relation client : traitement des demandes spéciales et des réclamations',
    ],
    debouches: [
      'Gouvernant(e) général(e) d’hôtel 4 ou 5 étoiles',
      'Gouvernant(e) d’étage ou adjoint(e) en palace et resort',
      'Responsable housekeeping dans les résidences haut de gamme',
      'Évolution vers des postes de direction des services hébergement',
    ],
    price: 499000,
  },
  {
    id: 'maitre-hotel',
    title: 'Maître d’Hôtel',
    category: 'manager',
    shortDesc: 'Le chef d’orchestre du service en salle et de l’expérience client.',
    longDesc: 'Le Maître d’Hôtel est le chef d’orchestre de la salle : il accueille la clientèle, place les convives, coordonne le ballet des serveurs et veille à ce que chaque service soit une expérience mémorable. Cette formation développe les compétences rares qui distinguent les grands professionnels de salle : art de l’accueil et du protocole, supervision et formation de l’équipe, gestion des réservations et de l’occupation des tables, conseil sur les vins et les accords mets-vins, gestion des réclamations avec diplomatie. Vous apprendrez aussi la dimension commerciale du poste : vente additionnelle, fidélisation de la clientèle et contribution à la rentabilité du restaurant. Un parcours idéal pour accéder rapidement à des responsabilités dans la restauration haut de gamme.',
    image: roleMaitreHotelImg,
    sections: [
      'Organisation du service : mise en place de la salle, plan de tables, briefings d’équipe',
      'Art de l’accueil : protocole, placement des clients, gestion des VIP',
      'Supervision et formation de l’équipe de salle',
      'Connaissance des vins, des boissons et des accords mets-vins',
      'Gestion des réclamations et des situations délicates avec diplomatie',
      'Vente additionnelle et contribution à la rentabilité du restaurant',
    ],
    debouches: [
      'Maître d’hôtel en restaurant gastronomique ou hôtel de luxe',
      'Chef de rang puis responsable de salle',
      'Responsable banquets et événementiel',
      'Évolution vers la direction de restauration',
    ],
    price: 499000,
  },
].sort(byPriceAsc);

export const AGENT_MAITRISE_METIERS = [
  {
    id: 'valet-femme-chambre',
    title: 'Valet / Femme de Chambre',
    category: 'agent-maitrise',
    shortDesc: 'Les professionnels de la propreté, du confort et de la mise en valeur des chambres.',
    longDesc: 'Le Valet et la Femme de Chambre sont les artisans du confort et de la première impression : une chambre impeccable est la promesse tenue d’un séjour réussi. Cette formation vous enseigne les techniques rigoureuses des grands hôtels : nettoyage et remise en état des chambres et suites, art du lit et dressage de la salle de bain, utilisation professionnelle des produits et du matériel, respect des protocoles d’hygiène et de sécurité. Vous apprendrez également l’organisation du chariot, la gestion du temps par chambre, la discrétion et le savoir-être face à la clientèle internationale. À l’issue de la formation et du stage, vous serez immédiatement opérationnel(le) pour intégrer les équipes d’étage des hôtels 3 à 5 étoiles.',
    image: roleValetFemmeChambreImg,
    sections: [
      'Techniques de nettoyage et de remise en état des chambres et suites',
      'Art du lit, dressage de la salle de bain et finitions haut de gamme',
      'Normes d’hygiène, de sécurité et protocoles professionnels',
      'Organisation du chariot, gestion du temps et priorisation des tâches',
      'Utilisation des produits et du matériel professionnel',
      'Savoir-être, discrétion et relation avec la clientèle',
    ],
    debouches: [
      'Valet ou femme de chambre en hôtel 3 à 5 étoiles',
      'Employé(e) d’étage en résidence hôtelière ou resort',
      'Évolution vers chef d’étage puis gouvernant(e)',
      'Opportunités dans les hôtels et croisières à l’international',
    ],
    price: 299000,
  },
  {
    id: 'barman-mixologie',
    title: 'Barman / Barmaid',
    category: 'agent-maitrise',
    shortDesc: 'Le professionnel du bar qui maîtrise le service et la création de cocktails.',
    longDesc: 'Le Barman ou la Barmaid est à la fois un technicien, un artiste et un commerçant : derrière son comptoir, il crée des expériences que les clients n’oublient pas. Cette formation vous plonge dans l’univers professionnel du bar : maîtrise des techniques de service au comptoir et à table, connaissance approfondie des boissons (vins, spiritueux, bières, softs), art de la mixologie et création de cocktails classiques et signatures, gestion de la caisse et des stocks. Vous apprendrez aussi le service responsable de l’alcool, les règles d’hygiène et l’animation du bar, un véritable spectacle qui fidélise la clientèle. De quoi viser les bars d’hôtels, les lounges et les établissements les plus réputés.',
    image: roleBarMixologyImg,
    sections: [
      'Techniques de service au comptoir et à table',
      'Connaissance des boissons : vins, spiritueux, bières et boissons sans alcool',
      'Mixologie : cocktails classiques, créations signatures et présentation',
      'Service responsable de l’alcool et réglementation',
      'Hygiène, organisation du poste et gestion des stocks',
      'Accueil client, animation du bar et gestion de la caisse',
    ],
    debouches: [
      'Barman / barmaid en hôtel, lounge, restaurant ou bar à cocktails',
      'Chef barman après expérience',
      'Barman en croisière ou resort international',
      'Création de son propre bar ou activité de consultant en mixologie',
    ],
    price: 399000,
  },
  {
    id: 'serveur-hotesse',
    title: 'Serveur',
    category: 'agent-maitrise',
    shortDesc: 'Le professionnel du service client, de l’accueil au paiement.',
    longDesc: 'Le Serveur est le visage du restaurant : sa maîtrise du service transforme un simple repas en expérience d’exception. Cette formation vous apprend l’intégralité du métier : accueil et placement des clients, prise de commande, techniques de service à l’assiette, à l’anglaise et au guéridon, port du plateau, découpage et service des vins, gestion de la caisse et de l’encaissement. Vous développerez la communication professionnelle, la gestion du stress en coup de feu, la vente suggestive et le traitement élégant des réclamations. Formé(e) aux standards du service 5 étoiles, vous serez prêt(e) à servir dans les restaurants gastronomiques, les hôtels de luxe et les événements prestigieux.',
    image: roleServeurHotesseImg,
    sections: [
      'Accueil, placement des clients et prise de commande',
      'Techniques de service : à l’assiette, à l’anglaise, au guéridon',
      'Port du plateau, débarrassage et mise en place de la salle',
      'Service des vins et des boissons',
      'Vente suggestive et communication professionnelle',
      'Gestion des réclamations, de la caisse et de l’encaissement',
    ],
    debouches: [
      'Serveur en restaurant, hôtel ou traiteur événementiel',
      'Chef de rang puis maître d’hôtel',
      'Emplois dans les croisières et resorts internationaux',
      'Évolution vers l’encadrement de salle',
    ],
    price: 299000,
  },
  {
    id: 'audit-nuit',
    title: "Audit de Nuit / Réceptionniste",
    category: 'agent-maitrise',
    shortDesc: "Le premier et le dernier contact du client dans l’établissement. Clôture comptable, sécurité nocturne et traitement des demandes urgentes.",
    longDesc: "Le Réceptionniste est l’ambassadeur de l’hôtel : premier sourire à l’arrivée, dernière attention au départ, il conditionne l’ensemble de l’expérience client. Cette formation vous rend maître de toutes les facettes du poste : accueil des clientèles nationales et internationales, check-in et check-out, gestion des réservations et des canaux de distribution (OTA, agences, direct), facturation et encaissements, traitement des demandes spéciales et des réclamations. Vous serez formé(e) aux logiciels hôteliers (PMS) les plus répandus, aux techniques de vente de chambres (upselling) et à la coordination avec les étages, la restauration et la conciergerie. Une polyvalence qui fait du réceptionniste le profil le plus recruté de l’hôtellerie. L’Auditeur de Nuit est le gardien de l’hôtel quand la ville dort : il clôture la journée comptable, veille sur la sécurité des clients et du bâtiment, et assure la continuité du service. Cette formation, rare et très recherchée, vous apprend à contrôler et clôturer les transactions du jour, à établir les rapports de nuit destinés à la direction, à gérer les arrivées et départs nocturnes, à surveiller les accès et à réagir avec sang-froid aux situations d’urgence. Vous maîtriserez les logiciels hôteliers (PMS), les procédures de sécurité et la transmission rigoureuse des informations à l’équipe du matin. Un poste de confiance, aux responsabilités réelles, qui ouvre la voie vers la réception et la comptabilité hôtelière.",
    image: roleAuditNuitImg,
    sections: [
      "Accueil du client : check-in, check-out et relation clientèle internationale",
      "Gestion des réservations et des canaux de distribution (OTA, agences, direct)",
      "Maîtrise des logiciels hôteliers (PMS) et de la facturation",
      "Techniques de vente : upselling et optimisation du remplissage",
      "Traitement des réclamations et des situations délicates",
      "Coordination avec les étages, la restauration et la conciergerie",
      "Clôture journalière : contrôle et régularisation des transactions",
      "Établissement des rapports de nuit pour la direction",
      "Accueil nocturne : arrivées tardives, départs matinaux, demandes urgentes",
      "Sécurité : surveillance des accès, rondes et gestion des urgences",
      "Transmission des informations et coordination avec les équipes"
    ],
    debouches: [
      "Réceptionniste en hôtel 3 à 5 étoiles",
      "Auditeur de nuit en hôtel 3 à 5 étoiles",
      "Réceptionniste de nuit puis réceptionniste de jour",
      "Chef de réception puis directeur des hébergements",
      "Agent de réservation en hôtel, agence ou centrale de réservation",
      "Concierge ou guest relations dans les établissements de luxe",
      "Évolution vers la comptabilité ou le contrôle de gestion hôtelier",
      "Postes de confiance dans les grands établissements internationaux"
    ],
    price: 299000,
  },
  {
    id: 'cuisinier',
    title: 'Cuisinier',
    category: 'agent-maitrise',
    shortDesc: 'Les techniques essentielles de la cuisine professionnelle et de la restauration.',
    longDesc: 'La formation de Cuisinier(e) vous ouvre les portes des brigades professionnelles : de la mise en place au dressage, vous apprendrez les gestes et les techniques qui font la réputation des grandes tables. Au programme : techniques de base (taillages, cuissons, fonds, sauces), organisation du poste de travail, élaboration de plats variés alliant cuisine internationale et richesses gastronomiques africaines, présentation et dressage soigné, calcul des coûts matières. Une place centrale est donnée à l’hygiène et à la sécurité alimentaire (méthode HACCP), exigence absolue des employeurs. Grâce aux ateliers pratiques et au stage en cuisine professionnelle, vous serez capable d’intégrer rapidement une brigade de restaurant, d’hôtel ou de traiteur, et d’évoluer vers les postes de chef de partie puis de chef de cuisine.',
    image: roleChefCuisineImg,
    sections: [
      'Techniques de base : taillages, cuissons, fonds et sauces',
      'Mise en place et organisation du poste de travail',
      'Élaboration de plats : cuisine internationale et gastronomie africaine',
      'Dressage et présentation des assiettes',
      'Hygiène et sécurité alimentaire : méthode HACCP',
      'Calcul des coûts matières et gestion des approvisionnements',
    ],
    debouches: [
      'Commis de cuisine puis chef de partie en restaurant ou hôtel',
      'Cuisinier en restauration collective, traiteur ou événementiel',
      'Évolution vers chef de cuisine et chef exécutif',
      'Création de sa propre activité de restauration ou de traiteur',
    ],
    price: 499000,
  },
].sort(byPriceAsc);

export const LANGUES_METIERS = [
  {
    id: 'anglais-debutant',
    title: 'Bases de la langue anglaise — niveau débutant',
    category: 'langues-communication',
    shortDesc: 'Acquérir les bases essentielles pour comprendre et utiliser l’anglais dans les situations courantes.',
    longDesc: 'Cette formation s’adresse aux débutants qui souhaitent construire des bases solides en anglais. Elle développe progressivement la compréhension, l’expression orale, la lecture et l’écriture à travers des situations concrètes. Les apprenants acquièrent le vocabulaire indispensable, les structures grammaticales fondamentales et la confiance nécessaire pour échanger simplement dans la vie quotidienne et préparer leur passage au niveau intermédiaire.',
    image: roleAnglaisTourismeImg,
    sections: [
      'Salutations, présentations et échanges du quotidien',
      'Vocabulaire essentiel et expressions usuelles',
      'Grammaire fondamentale et construction de phrases simples',
      'Compréhension orale à partir de dialogues progressifs',
      'Lecture et rédaction de messages courts',
      'Mises en situation pour gagner en confiance à l’oral',
    ],
    debouches: [
      'Accès au niveau intermédiaire d’anglais',
      'Communication simple avec une clientèle anglophone',
      'Renforcement du profil pour les métiers de service',
      'Préparation à la spécialisation en anglais du tourisme et de l’hôtellerie',
    ],
    price: 199000,
  },
  {
    id: 'anglais-intermediaire',
    title: 'Consolidation avant la spécialisation touristique — niveau intermédiaire',
    category: 'langues-communication',
    shortDesc: 'Renforcer ses acquis et communiquer avec davantage d’aisance avant la spécialisation touristique.',
    longDesc: 'Ce niveau intermédiaire consolide les bases linguistiques et prépare l’apprenant à utiliser l’anglais dans un environnement professionnel. La formation améliore la compréhension de conversations plus riches, la précision grammaticale, la fluidité à l’oral et la qualité des écrits. Des exercices pratiques permettent de développer les automatismes nécessaires avant d’aborder le vocabulaire spécialisé du tourisme et de l’hôtellerie.',
    image: roleAnglaisTourismeImg,
    sections: [
      'Révision et consolidation des structures grammaticales',
      'Enrichissement du vocabulaire général et professionnel',
      'Compréhension de conversations et de consignes détaillées',
      'Expression orale, prononciation et fluidité',
      'Rédaction de courriels et de documents simples',
      'Préparation aux situations de communication touristique',
    ],
    debouches: [
      'Accès au niveau professionnel tourisme et hôtellerie',
      'Communication autonome dans un environnement de service',
      'Meilleure employabilité auprès d’établissements internationaux',
      'Préparation aux entretiens et échanges professionnels en anglais',
    ],
    price: 199000,
  },
  {
    id: 'anglais-tourisme-hotellerie',
    title: 'Anglais du tourisme et de l’hôtellerie — niveau professionnel',
    category: 'langues-communication',
    shortDesc: 'Maîtriser l’anglais métier pour accueillir et servir une clientèle internationale avec professionnalisme.',
    longDesc: 'Cette spécialisation développe l’anglais opérationnel exigé dans le tourisme, l’hôtellerie et la restauration. Grâce à des dialogues métier, des jeux de rôle et des situations inspirées du terrain, les apprenants maîtrisent le vocabulaire de l’accueil, de la réservation, de la réception, du service en salle et de la gestion des demandes clients. Ils apprennent à communiquer avec précision, courtoisie et assurance tout au long du parcours client.',
    image: roleAnglaisTourismeImg,
    sections: [
      'Accueil, orientation et information de la clientèle internationale',
      'Réservations, check-in, check-out et facturation en anglais',
      'Vocabulaire professionnel de l’hôtellerie et de la restauration',
      'Prise de commande et présentation des services',
      'Traitement des demandes particulières et des réclamations',
      'Courriels, appels téléphoniques et mises en situation professionnelles',
    ],
    debouches: [
      'Accueil et réception dans les hôtels internationaux',
      'Service en restauration auprès d’une clientèle anglophone',
      'Agences de voyages, tourisme et relations clients',
      'Accès facilité aux établissements haut de gamme et internationaux',
    ],
    price: 299000,
  },
].sort(byPriceAsc);

export const ALL_METIERS = [...MANAGER_METIERS, ...AGENT_MAITRISE_METIERS, ...LANGUES_METIERS].sort(byPriceAsc);

export function findMetierById(id) {
  return ALL_METIERS.find((metier) => metier.id === id);
}

export function formatFcfa(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 'Sur demande';
  return `${n.toLocaleString('fr-FR').replace(/ |\s/g, ' ')} FCFA`;
}

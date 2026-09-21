/**
 * Données de la page "Formations par métier".
 * Chaque métier dispose d'une fiche complète : description, programme, tarif, image.
 */

export const MANAGER_METIERS = [
  {
    id: 'directeur-hotel',
    title: 'Directeur d\'Hôtel',
    category: 'manager',
    shortDesc: 'Le visionnaire stratégique qui pilote la performance globale d\'un établissement hôtelier.',
    longDesc: 'Le Directeur d\'Hôtel est le garant de la rentabilité, de l\'image de marque et de l\'expérience client. Cette formation de haut niveau prépare aux fonctions de direction générale : gestion financière, marketing hôtelier, ressources humaines, qualité de service, revenue management et leadership d\'équipes multidisciplinaires. Vous apprendrez à piloter un établissement dans sa globalité tout en respectant les standards internationaux du luxe.',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Stratégie de gestion hôtelière et revenue management',
      'Section 2 — Leadership, management d\'équipes et développement des talents',
      'Section 3 — Marketing, expérience client et excellence opérationnelle'
    ],
    price: 799000
  },
  {
    id: 'maitre-dhotel-chef-service',
    title: 'Maître d\'Hôtel / Chef de Service',
    category: 'manager',
    shortDesc: 'Le chef d\'orchestre du service qui encadre les équipes et garantit l\'excellence de l\'expérience client.',
    longDesc: 'Le Maître d\'Hôtel et le Chef de Service dirigent le bon fonctionnement quotidien d\'un service en salle ou en restauration. Ils accueillent la clientèle, supervisent le placement, coordonnent les équipes, optimisent les plannings et veillent au respect des rituels du service haut de gamme. Cette formation prépare aux responsabilités de direction de salle avec un fort accent sur le management opérationnel, le relationnel, la résolution de conflits et l\'excellence opérationnelle.',
    image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Organisation et supervision du service',
      'Section 2 — Management d\'équipe et animation des briefings',
      'Section 3 — Qualité, satisfaction client et gestion des réclamations'
    ],
    price: 499000
  },
  {
    id: 'chef-detage',
    title: 'Chef d\'Étage',
    category: 'manager',
    shortDesc: 'Le responsable de l\'organisation et de la qualité des étages d\'un hôtel.',
    longDesc: 'Le Chef d\'Étage supervise l\'ensemble du service d\'hébergement. Il coordonne les équipes de gouvernantes, valets et femmes de chambre, contrôle la propreté des chambres, gère les stocks de linge et veille à la satisfaction des clients. Cette formation prépare à l\'encadrement opérationnel des étages avec rigueur et sens du service.',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Organisation et supervision des étages',
      'Section 2 — Contrôle qualité, inspection et normes d\'hygiène',
      'Section 3 — Gestion des stocks, du linge et management d\'équipe'
    ],
    price: 499000
  },
  {
    id: 'chef-de-reception',
    title: 'Chef de Réception',
    category: 'manager',
    shortDesc: 'Le manager de l\'accueil qui garantit la fluidité et l\'excellence du premier contact client.',
    longDesc: 'Le Chef de Réception dirige l\'équipe de l\'accueil et veille à la qualité du service client dès l\'arrivée. Il supervise les check-in/check-out, la gestion des réservations, la facturation et la coordination avec les autres services. Cette formation développe votre leadership, votre maîtrise des PMS et votre capacité à gérer les situations complexes.',
    image: 'https://images.unsplash.com/photo-1561501900-3701fa6a0864?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Management de l\'équipe d\'accueil',
      'Section 2 — Maîtrise des PMS, réservations et revenue management',
      'Section 3 — Relation client, réclamations et service VIP'
    ],
    price: 499000
  },
  {
id: 'gouvernante',
  title: 'Gouvernant / Gouvernante',
    category: 'manager',
    shortDesc: 'Le responsable suprême de la propreté, du standing et de l\'organisation des étages.',
    longDesc: 'Le Gouvernant ou la Gouvernante est le pilier de l\'expérience client en chambre. Il ou elle dirige et coordonne l\'équipe des valets et femmes de chambre, établit les plannings, contrôle la qualité des suites, gère les stocks de linge et de produits d\'entretien, et veille au respect des normes d\'hygiène et de sécurité. Cette formation vous prépare à occuper des postes de responsabilité dans les établissements hôteliers haut de gamme.',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Organisation et supervision du service d\'étage',
      'Section 2 — Contrôle qualité et inspection des chambres',
      'Section 3 — Gestion des stocks, du linge et des produits d\'entretien'
    ],
    price: 499000
  },
  {
    id: 'responsable-bar-restaurant',
    title: 'Responsable Bar',
    category: 'manager',
    shortDesc: 'Le manager qui anime et rentabilise l\'espace bar d\'un établissement.',
    longDesc: 'Le Responsable Bar pilote l\'activité commerciale et opérationnelle du bar. Il manage l\'équipe de bar, construit les cartes, optimise les coûts, veille au service client et développe la fidélisation. Cette formation combine management, techniques de service, mixologie et gestion commerciale.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Management des équipes bar et restaurant',
      'Section 2 — Création de cartes, mixologie et service des boissons',
      'Section 3 — Gestion commerciale, stocks et rentabilité'
    ],
    price: 499000
  }
];

export const AGENT_MAITRISE_METIERS = [
  // Cuisine
  {
    id: 'commis-cuisine-metier',
    title: 'Commis de Cuisine',
    category: 'agent-maitrise',
    shortDesc: 'La première marche des grandes brigades culinaires et de la haute gastronomie.',
    longDesc: 'Le Commis de Cuisine est la première marche des grandes brigades. Cette formation vous donne les bases fondamentales de la haute gastronomie : hygiène alimentaire, HACCP, techniques de découpe, mise en place, cuissons, sauces et assistance au chef de partie. Vous apprendrez à travailler dans un environnement exigeant, avec rigueur, rapidité et respect des protocoles.',
    image: 'https://images.unsplash.com/photo-1595295333158-4742f28fbd85?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Hygiène, HACCP et sécurité au poste',
      'Section 2 — Mise en place et assistance au chef de partie',
      'Section 3 — Nettoyage, rangement et gestion des stocks'
    ],
    price: 399000
  },
  // Service en Salle
  {
    id: 'serveur-hote-accueil',
    title: 'Serveur',
    category: 'agent-maitrise',
    shortDesc: 'Le visage souriant et efficace de l\'établissement, de l\'accueil au service à table.',
    longDesc: 'Le Serveur incarne l\'image de l\'établissement dès l\'arrivée du client. Cette formation vous apprend à accueillir avec élégance, orienter et informer la clientèle, prendre et transmettre les commandes, servir à table selon les règles de l\'art et gérer la caisse. Vous maîtriserez les techniques de communication, la gestion des réclamations et les standards du service 5 étoiles.',
    image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Accueil, réservations et placement',
      'Section 2 — Service à table et prise de commande',
      'Section 3 — Gestion des réclamations et de la caisse'
    ],
    price: 299000
  },
  {
    id: 'barman-mixologie',
    title: 'Barman / Barmaid',
    category: 'agent-maitrise',
    shortDesc: 'Le professionnel du bar qui allie technique de service et créativité des cocktails signatures.',
    longDesc: 'Le Barman et le spécialiste en Mixologie maîtrisent le service au comptoir, la préparation des boissons chaudes et froides, la création de cocktails originaux et le service responsable de l\'alcool. Cette formation allie techniques de service, connaissance des produits et des spiritueux, créativité, hygiène et relation client dans un environnement de bar professionnel.',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Techniques de service au bar et au comptoir',
      'Section 2 — Préparation des boissons et service responsable',
      'Section 3 — Accueil client et gestion de la caisse'
    ],
    price: 399000
  },
  // Réception et Accueil
  {
    id: 'receptionniste-metier',
    title: 'Réceptionniste',
    category: 'agent-maitrise',
    shortDesc: 'Le premier et le dernier sourire de l\'hôtel, maître de l\'accueil et de l\'administratif.',
    longDesc: 'Le Réceptionniste est le premier contact du client et l\'image de l\'établissement. Cette formation vous permet de maîtriser les logiciels hôteliers (PMS), l\'accueil des clients internationaux, le check-in/check-out, la gestion des réservations, la facturation, le traitement des demandes spéciales et la coordination avec les autres services.',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Accueil, check-in/check-out et planning des chambres',
      'Section 2 — Gestion des réservations et des canaux de distribution',
      'Section 3 — Facturation et situations délicates'
    ],
    price: 299000
  },
  {
    id: 'night-auditor',
    title: 'Audit de Nuit',
    category: 'agent-maitrise',
    shortDesc: 'Clôture comptable, sécurité nocturne et traitement des demandes urgentes.',
    longDesc: 'L\'agent d\'audit de nuit assure la clôture journalière des comptes, la sécurité des clients et du bâtiment pendant la nuit, ainsi que le traitement des demandes urgentes. Cette formation vous prépare à gérer les transactions, établir les rapports de nuit, surveiller les accès, réagir aux situations d\'urgence et transmettre les informations essentielles à l\'équipe du matin avec rigueur et sérénité.',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Clôture journalière et contrôle des transactions',
      'Section 2 — Sécurité, veille et gestion des situations d\'urgence de nuit',
      'Section 3 — Rapports de nuit et transmission à l\'équipe du matin'
    ],
    price: 299000
  },
  {
    id: 'concierge-metier',
    title: 'Concierge',
    category: 'agent-maitrise',
    shortDesc: 'Le créateur d\'expériences sur-mesure pour une clientèle exigeante.',
    longDesc: 'Le Concierge est l\'architecte de l\'expérience client. Il répond aux demandes les plus exigeantes : réservations de restaurants et spectacles, organisation d\'excursions, services de voiturier, gestion des bagages et recommandations personnalisées. Cette formation développe votre réseau, votre culture du service, votre réactivité et votre capacité à transformer chaque séjour en expérience inoubliable.',
    image: 'https://images.unsplash.com/photo-1561501900-3701fa6a0864?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Service de conciergerie et recommandations',
      'Section 2 — Gestion des bagages et services voiturier/transport',
      'Section 3 — Expérience client globale et demandes spéciales'
    ],
    price: 299000
  },
  // Housekeeping
  {
    id: 'femme-de-chambre-valet',
    title: 'Femme de Chambre / Valet',
    category: 'agent-maitrise',
    shortDesc: 'Les artisans de la propreté, du confort et de la mise en valeur des chambres.',
    longDesc: 'La Femme de Chambre et le Valet sont les artisans invisibles de l\'excellence hôtelière. Cette formation vous enseigne les techniques rigoureuses de nettoyage, de remise en état et de mise en place des chambres et suites selon les standards internationaux. Vous maîtriserez l\'art du lit, le dressage de la salle de bain, le respect des protocoles d\'hygiène, ainsi que la gestion du temps et la discrétion face aux clients.',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Techniques de nettoyage et remise en état',
      'Section 2 — Normes d\'hygiène, sécurité et protocoles',
      'Section 3 — Organisation du travail quotidien et relation client'
    ],
    price: 299000
  },
  {
    id: 'equipier-etage',
    title: 'Équipiers d\'étage / Agent sanitaire',
    category: 'agent-maitrise',
    shortDesc: 'Garant de la propreté des grands espaces, de la désinfection et de la sécurité sanitaire.',
    longDesc: 'Les Équipiers d\'étage et Agents sanitaires assurent l\'entretien impeccable des parties communes, des circulations et des espaces à forte fréquentation. Ils appliquent les protocoles de désinfection, utilisent les équipements lourds et veillent au respect des normes d\'hygiène et de sécurité. Cette formation vous donne les compétences techniques et l\'autonomie nécessaires pour travailler dans les grands établissements hôteliers et résidentiels.',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Entretien des parties communes et circulation',
      'Section 2 — Hygiène sanitaire et gestion des déchets',
      'Section 3 — Sécurité, maintenance de premier niveau'
    ],
    price: 299000
  },
];

const RETIRED_METIER_IDS = new Set([
  'chef-cuisine',
  'chef-de-rang',
  'chef-de-reception',
  'equipier-etage',
]);

export const ALL_METIERS = [...MANAGER_METIERS, ...AGENT_MAITRISE_METIERS].filter(
  (metier) => !RETIRED_METIER_IDS.has(metier.id),
);

export function findMetierById(id) {
  return ALL_METIERS.find((m) => m.id === id);
}

export function formatFcfa(n) {
  return `${n.toLocaleString('fr-FR').replace(/\u202f|\s/g, ' ')} FCFA`;
}

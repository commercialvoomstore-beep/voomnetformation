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
    id: 'chef-de-service',
    title: 'Chef de Service',
    category: 'manager',
    shortDesc: 'Le manager opérationnel qui coordonne un service et assure la qualité du service client.',
    longDesc: 'Le Chef de Service supervise le bon fonctionnement quotidien d\'un service hôtelier ou restaurant. Il encadre les équipes, optimise les plannings, veille aux standards qualité et participe à la satisfaction client. Cette formation développe vos compétences en management opérationnel, communication interne, résolution de conflits et amélioration continue des processus.',
    image: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Organisation et supervision du service',
      'Section 2 — Management d\'équipe et animation des briefings',
      'Section 3 — Qualité, satisfaction client et gestion des réclamations'
    ],
    price: 499000
  },
  {
    id: 'maitre-dhotel-manager',
    title: 'Maître d\'Hôtel',
    category: 'manager',
    shortDesc: 'L\'officier de salle qui orchestre le service et garantit l\'expérience client en restauration.',
    longDesc: 'Le Maître d\'Hôtel est le chef d\'orchestre du service en salle. Il accueille la clientèle, supervise le placement, coordonne les équipes de salle et veille au respect des rituels du service haut de gamme. Cette formation prépare aux responsabilités de direction de salle avec un fort accent sur le relationnel, le management et l\'excellence opérationnelle.',
    image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Organisation et supervision du service',
      'Section 2 — Management d\'équipe et animation des briefings',
      'Section 3 — Qualité, satisfaction client et gestion des réclamations'
    ],
    price: 499000
  },
  {
    id: 'chef-de-cuisine',
    title: 'Chef de Cuisine',
    category: 'manager',
    shortDesc: 'Le leader de la brigade culinaire, maître des saveurs, des coûts et de la créativité.',
    longDesc: 'Le Chef de Cuisine dirige toute l\'activité culinaire d\'un établissement. Il conçoit les menus, manage la brigade, contrôle les coûts, assure la qualité sanitaire et créative des plats. Cette formation vous donne les bases du management de cuisine, de la gestion des approvisionnements, du calcul des coûts et du pilotage d\'une équipe de cuisiniers.',
    image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Gestion de brigade et organisation du poste',
      'Section 2 — Création de menus, coûts et gestion des stocks',
      'Section 3 — Hygiène, HACCP et standards de la haute gastronomie'
    ],
    price: 599000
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
    id: 'gouvernant-generale',
    title: 'Gouvernant(e) Général(e)',
    category: 'manager',
    shortDesc: 'Le responsable suprême de la propreté, du standing et de l\'organisation des étages.',
    longDesc: 'La Gouvernante Générale est le pilier de l\'expérience client en chambre. Elle dirige et coordonne l\'équipe des valets et femmes de chambre, établit les plannings, contrôle la qualité des suites, gère les stocks de linge et de produits d\'entretien, et veille au respect des normes d\'hygiène et de sécurité. Cette formation vous prépare à occuper des postes de responsabilité dans les établissements hôteliers haut de gamme.',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Organisation et supervision du service d\'étage',
      'Section 2 — Contrôle qualité et inspection des chambres',
      'Section 3 — Gestion des stocks, du linge et des produits d\'entretien'
    ],
    price: 499000
  },
  {
    id: 'chef-de-partie',
    title: 'Chef de Partie',
    category: 'manager',
    shortDesc: 'Le spécialiste d\'un poste de cuisine qui encadre et forme son équipe.',
    longDesc: 'Le Chef de Partie est responsable d\'une section de la cuisine : entremets, viandes, poissons, garde-manger, pâtisserie, etc. Il organise son poste, encadre ses commis, participe à la création des recettes et assure la qualité des préparations. Cette formation vous donne les compétences techniques et managériales pour diriger un poste en brigade professionnelle.',
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Organisation et gestion d\'un poste de cuisine',
      'Section 2 — Techniques avancées et créativité culinaire',
      'Section 3 — Encadrement des commis et contrôle qualité'
    ],
    price: 499000
  },
  {
    id: 'responsable-bar-restaurant',
    title: 'Responsable Bar-Restaurant',
    category: 'manager',
    shortDesc: 'Le manager qui anime et rentabilise l\'espace bar et restaurant d\'un établissement.',
    longDesc: 'Le Responsable Bar-Restaurant pilote l\'activité commerciale et opérationnelle du bar et du restaurant. Il manage les équipes de salle et de bar, construit les cartes, optimise les coûts, veille au service client et développe la fidélisation. Cette formation combine management, techniques de service, mixologie et gestion commerciale.',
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
,
,
,
  // Service en Salle
  {
    id: 'serveur-serveuse',
    title: 'Serveur / Serveuse',
    category: 'agent-maitrise',
    shortDesc: 'Le visage souriant et efficace du service client, de l\'accueil au paiement.',
    longDesc: 'Le Serveur et la Serveuse incarnent l\'image de l\'établissement. Cette formation vous apprend à accueillir avec élégance, prendre et transmettre les commandes, servir à table selon les règles de l\'art, gérer le port du plateau, le placement des clients et la caisse. Vous maîtriserez également les techniques de communication, la gestion des réclamations et les standards du service 5 étoiles.',
    image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Accueil, réservations et placement',
      'Section 2 — Service à table et prise de commande',
      'Section 3 — Gestion des réclamations et de la caisse'
    ],
    price: 299000
  },
  {
    id: 'commis-de-service',
    title: 'Commis de Service',
    category: 'agent-maitrise',
    shortDesc: 'Le collaborateur polyvalent qui soutient le service en salle avec efficacité.',
    longDesc: 'Le Commis de Service assiste les serveurs dans la mise en place, le débarrassage, le ravitaillement des stations et le service des plats. Cette formation développe votre rapidité, votre sens du service et votre connaissance des règles de présentation pour évoluer vers des postes de serveur ou de maître d\'hôtel.',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Mise en place et organisation de la salle',
      'Section 2 — Assistance au service et débarrassage',
      'Section 3 — Communication avec la cuisine et l\'équipe de salle'
    ],
    price: 249000
  },
,
,
  {
    id: 'hote-hotesse',
    title: 'Hôte / Hôtesse',
    category: 'agent-maitrise',
    shortDesc: 'L\'ambassadeur de l\'accueil qui oriente et accompagne la clientèle avec élégance.',
    longDesc: 'L\'Hôte et l\'Hôtesse d\'accueil sont les premiers visages de l\'établissement. Ils accueillent, informent, orientent les clients et contribuent à la qualité de l\'expérience dès l\'arrivée. Cette formation développe votre présentation, votre élocution, votre maîtrise des langues et votre sens du service personnalisé.',
    image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Accueil, réservations et placement',
      'Section 2 — Service à table et prise de commande',
      'Section 3 — Gestion des réclamations et de la caisse'
    ],
    price: 299000
  },
  {
    id: 'barman-barmaid',
    title: 'Barman / Barmaid',
    category: 'agent-maitrise',
    shortDesc: 'Le professionnel du bar qui sert les boissons avec technique et convivialité.',
    longDesc: 'Le Barman et la Barmaid maîtrisent le service au comptoir, la préparation des boissons chaudes et froides, le service responsable de l\'alcool et l\'accueil de la clientèle. Cette formation allie techniques de service, connaissance des produits, hygiène et relation client dans un environnement de bar professionnel.',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Techniques de service au bar et au comptoir',
      'Section 2 — Préparation des boissons et service responsable',
      'Section 3 — Accueil client et gestion de la caisse'
    ],
    price: 399000
  },
  {
    id: 'mixologue',
    title: 'Mixologue',
    category: 'agent-maitrise',
    shortDesc: 'L\'artisan créatif des cocktails signatures et de l\'expérience bar.',
    longDesc: 'Le Mixologue crée des cocktails originaux, maîtrise les techniques de préparation et participe à l\'ambiance et au service du bar. Cette formation développe votre créativité, votre connaissance des spiritueux, des sirops et des techniques de mixologie moderne pour offrir une expérience client mémorable.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Techniques de service au bar et au comptoir',
      'Section 2 — Préparation des boissons et service responsable',
      'Section 3 — Accueil client et gestion de la caisse'
    ],
    price: 399000
  },
,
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
    title: 'Night Auditor',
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
    id: 'portier-bagagiste',
    title: 'Portier / Bagagiste',
    category: 'agent-maitrise',
    shortDesc: 'Le professionnel de l\'accueil physique, des bagages et de la première impression client.',
    longDesc: 'Le Portier et le Bagagiste accueillent les clients à l\'entrée de l\'hôtel, gèrent les bagages, orientent les véhicules et assurent les premiers et derniers contacts du séjour. Cette formation développe votre courtoisie, votre organisation, votre maîtrise des règles de sécurité et votre capacité à offrir un service personnalisé.',
    image: 'https://images.unsplash.com/photo-1561501900-3701fa6a0864?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Accueil à l\'entrée et gestion des bagages',
      'Section 2 — Organisation des arrivées et des départs',
      'Section 3 — Sécurité, courtoisie et service personnalisé'
    ],
    price: 249000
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
,
,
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
,
  {
    id: 'prepose-entretien',
    title: 'Préposé à l\'Entretien',
    category: 'agent-maitrise',
    shortDesc: 'Le garant de la propreté et du bon entretien des espaces communs et techniques.',
    longDesc: 'Le Préposé à l\'Entretien assure le nettoyage et l\'entretien des parties communes, des circulations et des espaces techniques. Il applique les protocoles de désinfection, utilise les équipements appropriés et veille au respect des normes d\'hygiène et de sécurité. Cette formation développe votre autonomie et votre polyvalence technique.',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: [
      'Section 1 — Entretien des parties communes et circulations',
      'Section 2 — Protocoles de désinfection et gestion des déchets',
      'Section 3 — Sécurité, maintenance de premier niveau et signalement'
    ],
    price: 249000
  },
,
];

export const ALL_METIERS = [...MANAGER_METIERS, ...AGENT_MAITRISE_METIERS];

export function findMetierById(id) {
  return ALL_METIERS.find((m) => m.id === id);
}

export function formatFcfa(n) {
  return `${n.toLocaleString('fr-FR').replace(/\u202f|\s/g, ' ')} FCFA`;
}

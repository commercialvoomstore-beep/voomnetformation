/** Catalogue unique des formations par métier. */

export const MANAGER_METIERS = [
  {
    id: 'directeur-hotel',
    title: 'Directeur d’Hôtel',
    category: 'manager',
    shortDesc: 'Le pilote stratégique de la performance et de l’excellence d’un établissement hôtelier.',
    longDesc: 'Le Directeur d’Hôtel dirige l’ensemble de l’établissement, coordonne les services et garantit la satisfaction des clients, la performance financière et le respect des standards hôteliers.',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Direction stratégique et pilotage de l’établissement', 'Management des équipes et qualité de service', 'Gestion financière, commerciale et expérience client'],
    price: 799000,
  },
  {
    id: 'directeur-restaurant',
    title: 'Directeur de Restauration',
    category: 'manager',
    shortDesc: 'Le stratège qui pilote la performance globale et l’image d’un restaurant.',
    longDesc: 'Le Directeur de Restauration garantit la rentabilité, la qualité de service et l’image de l’établissement. Il pilote les équipes de salle et de cuisine, la gestion financière et le développement commercial.',
    image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Stratégie commerciale, gestion financière et rentabilité', 'Management des équipes de salle et de cuisine', 'Expérience client, image de marque et développement'],
    price: 699000,
  },
  {
    id: 'gouvernante',
    title: 'Gouvernant / Gouvernante',
    category: 'manager',
    shortDesc: 'Le responsable de la propreté, du standing et de l’organisation des étages.',
    longDesc: 'Le Gouvernant ou la Gouvernante coordonne les valets et femmes de chambre, contrôle la qualité des chambres, organise les plannings et gère les stocks dans le respect des normes d’hygiène et de sécurité.',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Organisation et supervision du service d’étage', 'Contrôle qualité et inspection des chambres', 'Gestion des stocks, du linge et des produits'],
    price: 499000,
  },
  {
    id: 'maitre-hotel',
    title: 'Maître d’Hôtel',
    category: 'manager',
    shortDesc: 'Le chef d’orchestre du service en salle et de l’expérience client.',
    longDesc: 'Le Maître d’Hôtel accueille la clientèle, supervise l’équipe de salle et garantit un service fluide et haut de gamme. La formation développe le management, l’organisation et la relation client.',
    image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Organisation et supervision du service en salle', 'Relation client et gestion des réclamations', 'Management de l’équipe et contrôle qualité'],
    price: 499000,
  },
];

export const AGENT_MAITRISE_METIERS = [
  {
    id: 'valet-femme-chambre',
    title: 'Valet / Femme de Chambre',
    category: 'agent-maitrise',
    shortDesc: 'Les professionnels de la propreté, du confort et de la mise en valeur des chambres.',
    longDesc: 'Cette formation enseigne les techniques de nettoyage, de remise en état et de mise en place des chambres selon les standards hôteliers internationaux.',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Techniques de nettoyage et remise en état', 'Normes d’hygiène, sécurité et protocoles', 'Organisation du travail et relation client'],
    price: 299000,
  },
  {
    id: 'barman-mixologie',
    title: 'Barman / Barmaid',
    category: 'agent-maitrise',
    shortDesc: 'Le professionnel du bar qui maîtrise le service et la création de cocktails.',
    longDesc: 'La formation associe techniques de service, connaissance des boissons, mixologie, hygiène et relation client dans un environnement de bar professionnel.',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Techniques de service au bar', 'Préparation des boissons et service responsable', 'Accueil client et gestion de la caisse'],
    price: 399000,
  },
  {
    id: 'serveur-hotesse',
    title: 'Serveur',
    category: 'agent-maitrise',
    shortDesc: 'Le professionnel du service client, de l’accueil au paiement.',
    longDesc: 'La formation prépare à accueillir les clients, prendre les commandes, servir à table, gérer la caisse et appliquer les standards du service haut de gamme.',
    image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Accueil, réservations et placement', 'Service à table et prise de commande', 'Gestion des réclamations et de la caisse'],
    price: 299000,
  },
  {
    id: 'audit-nuit',
    title: 'Audit de Nuit',
    category: 'agent-maitrise',
    shortDesc: 'Clôture comptable, sécurité nocturne et traitement des demandes urgentes.',
    longDesc: 'L’agent d’audit de nuit assure la clôture journalière des comptes, la sécurité des clients et le traitement des demandes urgentes avec rigueur.',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Clôture journalière et contrôle des transactions', 'Sécurité et gestion des urgences', 'Rapports de nuit et transmission'],
    price: 299000,
  },
  {
    id: 'receptionniste',
    title: 'Réceptionniste',
    category: 'agent-maitrise',
    shortDesc: 'Le premier et le dernier contact du client dans l’établissement.',
    longDesc: 'La formation permet de maîtriser l’accueil, les réservations, le check-in, le check-out, la facturation et les logiciels hôteliers.',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Accueil et gestion du séjour', 'Réservations et canaux de distribution', 'Facturation et situations délicates'],
    price: 299000,
  },
  {
    id: 'cuisinier',
    title: 'Cuisine',
    category: 'agent-maitrise',
    shortDesc: 'Les techniques essentielles de la cuisine professionnelle et de la restauration.',
    longDesc: 'La formation Cuisine développe la préparation, les techniques de cuisson, le dressage, l’organisation du poste et le respect des normes d’hygiène alimentaire.',
    image: 'https://images.unsplash.com/photo-1595295333158-4742f28fbd85?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sections: ['Techniques culinaires et mise en place', 'Cuissons, sauces et dressage', 'Hygiène alimentaire et organisation du poste'],
    price: 399000,
  },
];

export const ALL_METIERS = [...MANAGER_METIERS, ...AGENT_MAITRISE_METIERS];

export function findMetierById(id) {
  return ALL_METIERS.find((metier) => metier.id === id);
}

export function formatFcfa(n) {
  return `${n.toLocaleString('fr-FR').replace(/\u202f|\s/g, ' ')} FCFA`;
}
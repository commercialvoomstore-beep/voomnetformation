'use client';
import standardsMondiauxImgFile from '@/assets/standards-mondiaux.jpg';
const standardsMondiauxImg = standardsMondiauxImgFile.src;
import logoVoomnetFile from '@/assets/logo-voomnet.png';
const logoVoomnet = logoVoomnetFile.src;
import aboutVoomnetImgFile from '@/assets/about-voomnet.jpg';
const aboutVoomnetImg = aboutVoomnetImgFile.src;
import marieAudreyTadeImgFile from '@/assets/marie-audrey-tade.jpg';
const marieAudreyTadeImg = marieAudreyTadeImgFile.src;
import talentsPresenceImgFile from '@/assets/talents-presence.jpg';
const talentsPresenceImg = talentsPresenceImgFile.src;
import recruitmentEmployersImgFile from '@/assets/recruitment-employers.jpg';
const recruitmentEmployersImg = recruitmentEmployersImgFile.src;
import testimonialMariamImgFile from '@/assets/testimonial-mariam.jpg';
const testimonialMariamImg = testimonialMariamImgFile.src;
import testimonialKouameImgFile from '@/assets/testimonial-kouame.jpg';
const testimonialKouameImg = testimonialKouameImgFile.src;
import testimonialAwaImgFile from '@/assets/testimonial-awa.jpg';
const testimonialAwaImg = testimonialAwaImgFile.src;
import poleHebergementImgFile from '@/assets/formations/pole-hebergement.jpg';
const poleHebergementImg = poleHebergementImgFile.src;
import directeurHotelImgFile from '@/assets/formations/directeur-hotel.jpg';
const directeurHotelImg = directeurHotelImgFile.src;
import poleRestaurationImgFile from '@/assets/formations/pole-restauration.jpg';
const poleRestaurationImg = poleRestaurationImgFile.src;
import poleReceptionImgFile from '@/assets/formations/pole-reception.jpg';
const poleReceptionImg = poleReceptionImgFile.src;
import poleLanguesImgFile from '@/assets/formations/pole-langues.jpg';
const poleLanguesImg = poleLanguesImgFile.src;
import roleAnglaisTourismeImgFile from '@/assets/formations/role-anglais-tourisme.jpg';
const roleAnglaisTourismeImg = roleAnglaisTourismeImgFile.src;
import roleValetFemmeChambreImgFile from '@/assets/formations/role-valet-femme-chambre.jpg';
const roleValetFemmeChambreImg = roleValetFemmeChambreImgFile.src;
import roleServeurHotesseImgFile from '@/assets/formations/role-serveur-hotesse.jpg';
const roleServeurHotesseImg = roleServeurHotesseImgFile.src;
import roleMaitreHotelImgFile from '@/assets/formations/role-maitre-hotel.jpg';
const roleMaitreHotelImg = roleMaitreHotelImgFile.src;
import roleCommisCuisineImgFile from '@/assets/formations/role-commis-cuisine.jpg';
const roleCommisCuisineImg = roleCommisCuisineImgFile.src;
import roleBarMixologyImgFile from '@/assets/formations/role-bar-mixology.jpg';
const roleBarMixologyImg = roleBarMixologyImgFile.src;
import roleGouvernanteImgFile from '@/assets/formations/role-gouvernante.jpg';
const roleGouvernanteImg = roleGouvernanteImgFile.src;
import roleAuditNuitImgFile from '@/assets/formations/role-audit-nuit.jpg';
const roleAuditNuitImg = roleAuditNuitImgFile.src;
import heroSlide1ImgFile from '@/assets/formations/hero-slide-1.jpg';
const heroSlide1Img = heroSlide1ImgFile.src;
import heroSlide2ImgFile from '@/assets/formations/hero-slide-2.jpg';
const heroSlide2Img = heroSlide2ImgFile.src;
import excellenceManagementImgFile from '@/assets/formations/excellence-management.jpg';
const excellenceManagementImg = excellenceManagementImgFile.src;
import roleDirecteurRestaurantImgFile from '@/assets/formations/role-directeur-restaurant.jpg';
const roleDirecteurRestaurantImg = roleDirecteurRestaurantImgFile.src;
import roleChefCuisineImgFile from '@/assets/formations/role-chef-cuisine.jpg';
const roleChefCuisineImg = roleChefCuisineImgFile.src;
import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { sendCandidatureNotification } from '@/lib/web3forms';
import { sendCandidatureEmail } from '@/lib/mail.functions';
import { saveCandidature } from '@/lib/candidatures.functions';
import { createRendezVous, getTakenSlots } from '@/lib/rendezvous.functions';
import { rendezVousSlots, isWeekend } from '@/lib/rendezvous-time';
import { envoyerCandidatureFormateur } from '@/lib/formateurs.functions';
import { MAX_FILE_BYTES, FORMATEUR_PAYS, FORMATEUR_DOMAINES, FORMATEUR_MODES } from '@/lib/formateur-options';
import { LanguageProvider, LanguageSwitcher, Translated } from '@/i18n/LanguageProvider';
import { ALL_METIERS, MANAGER_METIERS, AGENT_MAITRISE_METIERS, LANGUES_METIERS } from './metiers-data';
import { FAQS } from './faq-data';

/** Correspondance page interne <-> URL publique partageable. */
export const PAGE_PATHS = {
  home: '/',
  formations: '/formations',
  metiers: '/metiers',
  'metiers-management': '/metiers/management',
  'metiers-agents': '/metiers/agents-maitrise',
  'metiers-langues': '/metiers/langues-communication',
  tarifs: '/tarifs',
  about: '/a-propos',
  contact: '/contact',
  'rendez-vous': '/rendez-vous',
  'devenir-formateur': '/devenir-formateur',
  faq: '/faq',
  'guide-ecoles': '/meilleures-ecoles-hotellerie-restauration-cote-ivoire',
};

export function pageToPath(page) {
  if (!page) return '/';
  if (PAGE_PATHS[page]) return PAGE_PATHS[page];
  if (page.startsWith('pole-')) return `/formations/${page.slice('pole-'.length)}`;
  if (page === 'metier-anglais-debutant' || page === 'metier-anglais-intermediaire') {
    return '/metier/anglais-tourisme-hotellerie';
  }
  if (page === 'metier-receptionniste') return '/metier/audit-nuit';
  if (page.startsWith('metier-')) return `/metier/${page.slice('metier-'.length)}`;
  return '/';
}

export function pathToPage(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const found = Object.keys(PAGE_PATHS).find((key) => PAGE_PATHS[key] === clean);
  if (found) return found;
  if (clean.startsWith('/formations/')) return `pole-${clean.slice('/formations/'.length)}`;
  if (clean.startsWith('/metier/')) {
    const slug = clean.slice('/metier/'.length);
    if (slug === 'receptionniste') return 'metier-audit-nuit';
    return `metier-${slug}`;
  }
  return 'home';
}

const metierCategoryLabel = (category) =>
  category === 'manager'
    ? 'Postes de management & direction'
    : category === 'langues-communication'
      ? 'Langues & Communication'
      : "Postes d'agent de maîtrise & techniciens";

const ANGLAIS_PARCOURS = {
  id: 'anglais-tourisme-hotellerie',
  title: 'Parcours Anglais du tourisme et de l’hôtellerie — 3 niveaux',
  category: 'langues-communication',
  shortDesc: 'Une seule formation progressive : débutant, intermédiaire et professionnel.',
  image: roleAnglaisTourismeImg,
  priceLabel: '199 000 à 299 000 FCFA',
  minPrice: 199000,
};

const getMetierPriceLabel = (metier) => metier.priceLabel || formatFcfa(metier.price);

/** Regroupement des métiers par catégorie, chacune devenant sa propre page. */
const METIER_CATEGORIES = {
  manager: {
    page: 'metiers-management',
    title: 'Postes de management & direction',
    description: "Des parcours d'excellence pour diriger des équipes et piloter des établissements.",
    accent: '#C9A44C',
    list: MANAGER_METIERS,
  },
  'agent-maitrise': {
    page: 'metiers-agents',
    title: "Postes d'agent de maîtrise & techniciens",
    description: "Des formations concrètes pour maîtriser un métier technique et devenir opérationnel rapidement.",
    accent: '#7C3AED',
    list: AGENT_MAITRISE_METIERS,
  },
  'langues-communication': {
    page: 'metiers-langues',
    title: 'Langues & Communication',
    description: "Trois niveaux progressifs pour maîtriser l’anglais, des bases jusqu’aux situations professionnelles du tourisme et de l’hôtellerie.",
    accent: '#0F766E',
    list: [ANGLAIS_PARCOURS],
  },
};

import { 
  ChevronRight, 
  Menu, 
  X, 
  Award, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  ChefHat, 
  GlassWater, 
  BedDouble, 
  Building2,
  Users,
  ArrowLeft,
  Clock,
  BookOpen,
  Globe2,
  ChevronDown,
  Star,
  ShieldCheck,
  Sparkles,
  Mail,
  HelpCircle,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  GraduationCap,
  FileText,
  Send,
  UserPlus,
  CreditCard
} from 'lucide-react';

const WhatsAppIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
  </svg>
);

const FORMATION_PRICES = {
  'directeur-hotel': 799000,
  'directeur-restaurant': 699000,
  'maitre-hotel': 499000,
  gouvernante: 499000,
  'bar-mixology': 399000,
  'commis-cuisine': 399000,
  cuisinier: 499000,
  'serveur-hotesse': 299000,
  'valet-femme-chambre': 299000,
  'audit-nuit': 299000,
};

const FORMATIONS = [
  {
    id: 'hebergement',
    title: 'Pôle Hébergement',
    icon: <BedDouble className="w-8 h-8" />,
    description: 'Maîtrisez l\'art de l\'étage : propreté irréprochable, confort des résidents, gestion des stocks et supervision d\'équipe selon les standards hôteliers internationaux.',
    longDescription: 'Le pôle Hébergement forme les professionnels de l\'étage capables de garantir le bien-être et le confort des clients tout au long de leur séjour. De la gestion rigoureuse des chambres à la supervision des équipes de gouvernante, vous apprendrez les protocoles d\'hygiène, les techniques de nettoyage professionnel, le contrôle qualité des suites et l\'organisation logistique du linge et des stocks. Notre approche combine théorie, ateliers pratiques et immersion en entreprise pour vous rendre immédiatement opérationnel dans les hôtels 4 et 5 étoiles.',
    image: poleHebergementImg,
    imagePosition: 'center',
    roles: [
      {
        id: 'directeur-hotel',
        title: 'Directeur d’Hôtel',
        shortDesc: 'Le pilote stratégique de la performance et de l’excellence d’un établissement hôtelier.',
        longDesc: 'Le Directeur d’Hôtel dirige l’ensemble de l’établissement, coordonne les services et garantit la satisfaction des clients, la performance financière et le respect des standards hôteliers.',
        image: directeurHotelImg,
        price: FORMATION_PRICES['directeur-hotel'],
        sections: [
          "Section 1 — Direction stratégique et pilotage de l’établissement",
          "Section 2 — Management des équipes et qualité de service",
          "Section 3 — Gestion financière, commerciale et expérience client"
        ]
      },
      {
        id: 'gouvernante',
  title: 'Gouvernant / Gouvernante',
  price: FORMATION_PRICES.gouvernante,
  shortDesc: 'Responsable suprême de la propreté, du standing et de l\'organisation des étages.',
  longDesc: 'La gouvernante générale est le pilier de l\'expérience client en chambre. Elle dirige et coordonne l\'équipe des valets et femmes de chambres, établit les plannings, contrôle la qualité des suites, gère les stocks de linge et de produits d\'entretien, et veille au respect des normes d\'hygiène et de sécurité. Cette formation vous prépare à occuper des postes de responsabilité dans les établissements hôteliers haut de gamme en Afrique et à l\'international.',
  image: roleGouvernanteImg,
        sections: [
          "Section 1 — Organisation et supervision du service d'étage",
          "Section 2 — Contrôle qualité et inspection",
          "Section 3 — Gestion des stocks, du linge et des produits"
        ]
      },
      {
        id: 'valet-femme-chambre',
        title: 'Valet / Femme de Chambre',
        price: FORMATION_PRICES['valet-femme-chambre'],
        shortDesc: 'Les artisans de la propreté, du confort et de la mise en valeur des chambres.',
        longDesc: 'Le valet et la femme de chambre sont les artisans invisibles de l\'excellence hôtelière. Cette formation vous enseigne les techniques rigoureuses de nettoyage, de remise en état et de mise en place des chambres et suites selon les standards internationaux. Vous maîtriserez l\'art du lit, le dressage de la salle de bain, le respect des protocoles d\'hygiène, ainsi que la gestion du temps et la discr��tion face aux clients.',
        image: roleValetFemmeChambreImg,
        sections: [
          "Section 1 — Techniques de nettoyage et remise en état",
          "Section 2 — Normes d'hygiène, sécurité et protocoles",
          "Section 3 — Organisation du travail quotidien et relation client"
        ]
      },
    ]
  },
  {
    id: 'restauration',
    title: 'Pôle Restauration',
    icon: <ChefHat className="w-8 h-8" />,
    description: 'Maîtrisez l\'art culinaire, le service en salle, l\'accueil client et l\'art du bar pour exceller dans la restauration hôtelière, la haute gastronomie et la mixologie.',
    longDescription: 'Ce pôle regroupe les métiers de la cuisine, de la salle et du bar, trois univers complémentaires au cœur de l\'expérience client. De la création culinaire au service d\'exception, en passant par l\'accueil, la gestion des réclamations et l\'art de la mixologie, vous serez formé aux exigences des plus grands établissements. Nos programmes allient techniques professionnelles, sens du détail, culture du luxe, service responsable des boissons et immersion en entreprise pour vous préparer à intégrer les brigades, les salles et les bars des palaces, restaurants et hôtels d\'exception.',
    image: poleRestaurationImg,
    imagePosition: 'center',
    roles: [
      {
        id: 'serveur-hotesse',
        title: 'Serveur',
        price: FORMATION_PRICES['serveur-hotesse'],
        shortDesc: 'Le visage souriant et efficace du service client, de l\'accueil au paiement.',
        longDesc: 'Le serveur et l\'hôtesse d\'accueil incarnent l\'image de l\'établissement. Cette formation vous apprend à accueillir avec élégance, prendre et transmettre les commandes, servir à table selon les règles de l\'art, gérer le port du plateau, le placement des clients et la caisse. Vous maîtriserez également les techniques de communication, la gestion des réclamations et les standards du service 5 étoiles.',
        image: roleServeurHotesseImg,
        sections: [
          "Section 1 — Accueil, réservations et placement",
          "Section 2 — Service à table et prise de commande",
          "Section 3 — Gestion des réclamations et de la caisse"
        ]
      },
      {
        id: 'maitre-hotel',
        title: 'Maître d\'Hôtel',
        price: FORMATION_PRICES['maitre-hotel'],
        shortDesc: 'Superviseur de l\'accueil et du service en salle, garant de l\'expérience client.',
        longDesc: 'Le maître d\'hôtel est le chef d\'orchestre du service en salle. Il accueille la clientèle VIP, coordonne les tables, supervise l\'équipe de salle, veille au respect des standards et résout les situations délicates avec diplomatie. Cette formation prépare aux responsabilités de direction de salle dans la restauration haut de gamme, avec un fort accent sur le management, le relationnel et l\'excellence opérationnelle.',
        image: roleMaitreHotelImg,
        sections: [
          "Section 1 — Organisation et supervision du service en salle",
          "Section 2 — Relation client et gestion des réclamations",
          "Section 3 — Management de l'équipe et contrôle qualité"
        ]
      },
      {
        id: 'cuisinier',
        title: 'Cuisinier',
        price: FORMATION_PRICES.cuisinier,
        shortDesc: 'Le professionnel qui prépare et réalise des plats avec précision et créativité.',
        longDesc: 'La formation de Cuisinier(e) développe les techniques culinaires, l’organisation du poste, la maîtrise des cuissons, la présentation des plats et le respect des normes d’hygiène. Elle prépare à intégrer une brigade de restaurant ou d’hôtel.',
        image: roleChefCuisineImg,
        sections: [
          "Section 1 — Techniques culinaires, préparation et mise en place",
          "Section 2 — Cuissons, sauces et dressage des plats",
          "Section 3 — Hygiène alimentaire, organisation et gestion du poste"
        ]
      },
      {
        id: 'bar-mixology',
        title: 'Barman / Barmaid',
        price: FORMATION_PRICES['bar-mixology'],
        shortDesc: 'L\'art du service au bar, de la mixologie et du service responsable des boissons.',
        longDesc: 'Ce programme forme les professionnels du bar capables de servir les mets et boissons avec élégance, de maîtriser les techniques de service à table et au comptoir, d\'appliquer les règles du service responsable de l\'alcool, et de créer des cocktails signatures dans le respect des standards hôteliers internationaux.',
        image: roleBarMixologyImg,
        sections: [
          "Section 1 — Service et présentation des mets et boissons au bar",
          "Section 2 — Service à table des mets et boissons",
          "Section 3 — Service responsable des boissons alcoolisées",
          "Section 4 — L'Art de la Mixologie et du Service des Cocktails"
        ]
      },
      {
        id: 'directeur-restaurant',
        title: 'Directeur de Restauration',
        price: FORMATION_PRICES['directeur-restaurant'],
        shortDesc: 'Le stratège qui pilote la performance globale et l\'image d\'un restaurant.',
        longDesc: 'Le Directeur de Restaurant est le garant de la rentabilité, de la qualité de service et de l\'image de marque de l\'établissement. Cette formation prépare à la gestion globale d\'un restaurant : pilotage financier, management des ��quipes de salle et de cuisine, relation clientèle, marketing et développement commercial, dans le respect des standards de la restauration haut de gamme.',
        image: roleDirecteurRestaurantImg,
        sections: [
          "Section 1 — Stratégie commerciale, gestion financière et rentabilité",
          "Section 2 — Management des équipes de salle et de cuisine",
          "Section 3 — Expérience client, image de marque et développement"
        ]
      },
    ]
  },
  {
    id: 'reception',
    title: 'Pôle Réception / Réservation',
    icon: <Building2 className="w-8 h-8" />,
    description: 'Devenez l\'ambassadeur de l\'établissement : accueil, réservation, facturation et gestion nocturne des séjours.',
    longDescription: 'Le pôle Réception et Réservation forme les visages de l\'établissement. De l\'accueil chaleureux à la réservation multicanal, en passant par la facturation et l\'audit de nuit, vous apprendrez à offrir une expérience client fluide et mémorable. Nos formations s\'appuient sur les logiciels hôteliers les plus répandus et sur des mises en situation réelles pour vous rendre autonome dès votre première mission.',
    image: poleReceptionImg,
    imagePosition: 'center',
    roles: [
      {
        id: 'audit-nuit',
        title: "Audit de Nuit / Réceptionniste",
        price: FORMATION_PRICES['audit-nuit'],
        shortDesc: "Le premier et le dernier sourire de l'hôtel, maître de l'accueil et de l'administratif. Clôture comptable, sécurité nocturne et traitement des demandes urgentes.",
        longDesc: "Le réceptionniste est le premier contact du client et l'image de l'établissement. Cette formation vous permet de maîtriser les logiciels hôteliers (PMS), l'accueil des clients internationaux, le check-in/check-out, la gestion des réservations, la facturation, le traitement des demandes spéciales et la coordination avec les autres services. Vous développerez une polyvalence indispensable pour évoluer dans l'hôtellerie de luxe. L'agent d'audit de nuit assure la clôture journalière des comptes, la sécurité des clients et du bâtiment pendant la nuit, ainsi que le traitement des demandes urgentes. Cette formation vous prépare à gérer les transactions, établir les rapports de nuit, surveiller les accès, réagir aux situations d'urgence et transmettre les informations essentielles à l'équipe du matin avec rigueur et sérénité.",
        image: roleAuditNuitImg,
        sections: [
          "Accueil du client : check-in, check-out et relation clientèle internationale",
          "Gestion des réservations et des canaux de distribution (OTA, agences, direct)",
          "Maîtrise des logiciels hôteliers (PMS) et de la facturation",
          "Clôture journalière : contrôle et régularisation des transactions",
          "Accueil nocturne : arrivées tardives, départs matinaux, demandes urgentes",
          "Sécurité : surveillance des accès, rondes et gestion des urgences"
        ]
      },
    ]
  },
  {
    id: 'langues-communication',
    title: 'Pôle Langues & Communication',
    icon: <Globe2 className="w-8 h-8" />,
    description: "Développez un anglais professionnel adapté au tourisme et à l’hôtellerie, du niveau débutant jusqu’à une communication opérationnelle avec une clientèle internationale.",
    longDescription: "Le pôle Langues & Communication accompagne les apprenants dans une progression structurée en anglais professionnel. Le parcours consolide d’abord les bases indispensables, renforce ensuite la compréhension et l’expression, puis développe le vocabulaire et les automatismes propres au tourisme, à l’accueil, à la restauration et à l’hôtellerie.",
    image: poleLanguesImg,
    imagePosition: 'center',
    roles: [ANGLAIS_PARCOURS],
  }
];

/** Contenu "Rôle & Fonctions" affiché sur chaque page de formation/métier, indexé par id. */
const GOUVERNANTE_ROLE = {
  role: "La gouvernante générale est le pilier de l'expérience client en chambre. Bras droit de la direction hébergement, elle incarne l'exigence, le sens du détail et le standing qui font la réputation d'un établissement haut de gamme.",
  fonctions: [
    "Planifier et répartir le travail quotidien des équipes de valets et femmes de chambre",
    "Contrôler la qualité et la conformité des chambres selon les standards de l'établissement",
    "Gérer les stocks de linge, de produits d'entretien et le budget housekeeping",
    "Former, encadrer et évaluer le personnel d'étage",
    "Assurer la liaison avec la réception pour les arrivées, départs et demandes clients",
  ],
};
const VALET_ROLE = {
  role: "Le valet et la femme de chambre sont au cœur de l'expérience client en chambre. Discrets et minutieux, ils garantissent chaque jour un cadre impeccable, confortable et accueillant.",
  fonctions: [
    "Nettoyer et remettre en état les chambres et suites selon les protocoles hôteliers",
    "Réaliser la mise en place (literie, linge, produits d'accueil)",
    "Signaler les anomalies techniques ou objets oubliés",
    "Respecter les normes d'hygiène, de sécurité et la discrétion vis-à-vis des clients",
    "Gérer le chariot ainsi que les stocks de linge et de produits sur son secteur",
  ],
};
const EQUIPIER_ETAGE_ROLE = {
  role: "L'équipier d'étage et l'agent sanitaire veillent à la propreté et à la salubrité de tous les espaces communs, garantissant une expérience saine et agréable à chaque visiteur.",
  fonctions: [
    "Entretenir les parties communes, couloirs et espaces à forte fréquentation",
    "Appliquer les protocoles de désinfection et de gestion des déchets",
    "Utiliser et entretenir le matériel et les équipements de nettoyage",
    "Signaler les incidents et besoins de maintenance",
    "Respecter les consignes de sécurité et d'hygiène en vigueur",
  ],
};
const CHEF_ETAGE_ROLE = {
  role: "Le chef d'étage encadre l'ensemble du service d'hébergement au quotidien. Véritable relais entre la gouvernante générale et les équipes de terrain, il garantit la fluidité, la qualité et la réactivité du service en chambre.",
  fonctions: [
    "Coordonner et superviser les équipes de gouvernantes, valets et femmes de chambre",
    "Contrôler la propreté et la conformité des chambres avant remise en service",
    "Gérer les stocks de linge, de produits d'entretien et les commandes",
    "Traiter les demandes et réclamations clients liées à l'hébergement",
    "Assurer le reporting auprès de la direction hébergement",
  ],
};
const SERVEUR_ROLE = {
  role: "Premier visage de l'établissement en salle, le serveur et l'hôtesse d'accueil créent l'ambiance et l'expérience qui donneront envie au client de revenir.",
  fonctions: [
    "Accueillir, installer et conseiller la clientèle",
    "Prendre et transmettre les commandes avec précision",
    "Assurer le service à table selon les règles de l'art",
    "Gérer les encaissements et la facturation",
    "Traiter avec tact les remarques et réclamations des clients",
  ],
};
const MAITRE_HOTEL_ROLE = {
  role: "Le maître d'hôtel dirige l'ensemble du service en salle. Garant de l'excellence opérationnelle, il conjugue sens de l'accueil, gestion d'équipe et diplomatie face à une clientèle exigeante.",
  fonctions: [
    "Organiser le plan de salle, les réservations et l'affectation des rangs",
    "Superviser et animer l'équipe de serveurs et chefs de rang",
    "Accueillir personnellement la clientèle VIP",
    "Veiller au respect des standards de service et à la satisfaction client",
    "Gérer les situations délicates et les réclamations",
  ],
};
const COMMIS_CUISINE_ROLE = {
  role: "Le commis de cuisine est la première marche vers les grandes brigades. Rigoureux et rapide, il assiste les chefs de partie dans la préparation et la réalisation des plats.",
  fonctions: [
    "Réaliser la mise en place (épluchage, découpe, préparations de base)",
    "Assister les chefs de partie pendant le service",
    "Appliquer scrupuleusement les règles d'hygiène et la méthode HACCP",
    "Participer au nettoyage et au rangement du poste de travail",
    "Gérer les stocks et signaler les besoins en denrées",
  ],
};
const BAR_MIXOLOGY_ROLE = {
  role: "Le barman et le spécialiste en mixologie créent des expériences uniques autour du service des boissons, entre technique, créativité et sens du relationnel.",
  fonctions: [
    "Préparer et servir les boissons chaudes, froides et cocktails",
    "Créer et faire évoluer la carte de cocktails signature",
    "Appliquer les règles du service responsable de l'alcool",
    "Gérer les stocks, les approvisionnements et la caisse du bar",
    "Conseiller et fidéliser la clientèle du bar",
  ],
};
const RESPONSABLE_BAR_ROLE = {
  role: "Le responsable bar pilote la performance commerciale et op������rationnelle de l'espace bar, entre management d'équipe, créativité et gestion rigoureuse.",
  fonctions: [
    "Manager et planifier l'équipe de bar",
    "Concevoir les cartes de boissons et cocktails",
    "Piloter les coûts, les marges et les approvisionnements",
    "Garantir la qualité de service et la satisfaction client",
    "Développer les ventes et la fidélisation de la clientèle",
  ],
};
const AUDIT_NUIT_RECEPTIONNISTE_ROLE = {
  role: "Le réceptionniste est le premier et le dernier contact du client. Il incarne l'image de l'établissement et fluidifie chaque étape du séjour. L'agent d'audit de nuit garantit la continuité du service et la sécurité de l'établissement durant la nuit, tout en assurant la clôture comptable de la journée.",
  fonctions: [
    "Assurer l'accueil, le check-in et le check-out des clients",
    "Gérer les réservations et les canaux de distribution",
    "Facturer les séjours et traiter les paiements",
    "Répondre aux demandes spéciales et coordonner avec les autres services",
    "Maîtriser les logiciels hôteliers (PMS) et les procédures de sécurité",
    "Clôturer les comptes et transactions de la journée",
    "Assurer l'accueil et la sécurité des clients pendant la nuit",
    "Surveiller les accès et réagir aux situations d'urgence",
    "Établir les rapports de nuit",
    "Transmettre les informations essentielles à l'équipe du matin"
  ],
};
const CONCIERGE_ROLE = {
  role: "Le concierge est l'architecte des expériences sur-mesure. Il transforme chaque demande, même la plus exigeante, en souvenir mémorable pour le client.",
  fonctions: [
    "Répondre aux demandes personnalisées (réservations, excursions, spectacles)",
    "Coordonner les services de voiturier et de bagagerie",
    "Entretenir un réseau de partenaires et prestataires de qualité",
    "Anticiper les besoins de la clientèle VIP",
    "Gérer les situations imprévues avec réactivité et élégance",
  ],
};
const CHEF_RECEPTION_ROLE = {
  role: "Le chef de réception dirige l'équipe d'accueil et garantit un service fluide, professionnel et chaleureux du premier au dernier contact avec le client.",
  fonctions: [
    "Manager et planifier l'équipe de réception",
    "Superviser les check-in/check-out et la gestion des réservations",
    "Optimiser le taux d'occupation et le revenue management",
    "Gérer les situations complexes et les réclamations clients",
    "Assurer la coordination avec les autres départements de l'hôtel",
  ],
};
const ANGLAIS_ROLE = {
  role: "Ce programme s'adresse à tous les professionnels et futurs professionnels de l'hôtellerie souhaitant évoluer avec aisance face à une clientèle internationale, quel que soit leur niveau de départ.",
  fonctions: [
    "Communiquer avec fluidité à l'oral comme à l'écrit en anglais professionnel",
    "Maîtriser le vocabulaire spécifique à la réception, la restauration et la conciergerie",
    "Gérer des situations réelles avec une clientèle anglophone",
    "Rédiger des courriels et documents professionnels en anglais",
    "Se présenter aux certifications internationales reconnues",
  ],
};
const DIRECTEUR_HOTEL_ROLE = {
  role: "Le directeur d'hôtel est le stratège qui pilote la performance globale de l'établissement : image de marque, rentabilité et excellence de l'expérience client sur tous les fronts.",
  fonctions: [
    "Définir et piloter la stratégie commerciale et financière de l'hôtel",
    "Manager l'ensemble des chefs de service et des équipes",
    "Garantir la qualité de service et la satisfaction client à tous les niveaux",
    "Optimiser les revenus (revenue management) et maîtriser les charges",
    "Représenter l'établissement auprès des partenaires et investisseurs",
  ],
};
const DIRECTEUR_RESTAURANT_ROLE = {
  role: "Le directeur de restaurant pilote la performance globale de l'établissement : rentabilité, image de marque et excellence de l'expérience client, en salle comme en cuisine.",
  fonctions: [
    "Définir et piloter la stratégie commerciale et financière du restaurant",
    "Manager les équipes de salle et de cuisine dans leur ensemble",
    "Garantir la qualité de service et la satisfaction client",
    "Piloter les achats, les coûts matières et la rentabilité",
    "Développer la clientèle, l'image de marque et les partenariats",
  ],
};
const CHEF_CUISINE_ROLE = {
  role: "Le chef de cuisine dirige la brigade et façonne l'identité gastronomique du restaurant, entre créativité culinaire, exigence technique et gestion opérationnelle.",
  fonctions: [
    "Créer et faire évoluer la carte et les menus",
    "Diriger, former et coordonner l'ensemble de la brigade",
    "Garantir la qualité, la régularité et la présentation des plats",
    "Gérer les achats, les coûts matières et les stocks",
    "Veiller au strict respect des normes d'hygiène et de sécurité alimentaire",
  ],
};
const CHEF_DE_RANG_ROLE = {
  role: "Le chef de rang orchestre le service complet d'un rang de tables, de l'accueil du client jusqu'à l'encaissement, avec technicité et élégance.",
  fonctions: [
    "Accueillir les clients et présenter la carte avec conseil personnalisé",
    "Prendre les commandes et coordonner leur transmission en cuisine",
    "Assurer le service à l'assiette ou au guéridon selon les standards de la maison",
    "Proposer des accords mets-vins adaptés aux attentes du client",
    "Gérer l'addition, l'encaissement et le suivi de la satisfaction client",
  ],
};

const ROLE_DETAILS = {
  gouvernante: GOUVERNANTE_ROLE,
  'gouvernant-generale': GOUVERNANTE_ROLE,
  'valet-femme-chambre': VALET_ROLE,
  'femme-de-chambre-valet': VALET_ROLE,
  'equipier-etage': EQUIPIER_ETAGE_ROLE,
  'chef-detage': CHEF_ETAGE_ROLE,
  'serveur-hotesse': SERVEUR_ROLE,
  'serveur-hote-accueil': SERVEUR_ROLE,
  'maitre-hotel': MAITRE_HOTEL_ROLE,
  'maitre-dhotel-chef-service': MAITRE_HOTEL_ROLE,
  'commis-cuisine': COMMIS_CUISINE_ROLE,
  'commis-cuisine-metier': COMMIS_CUISINE_ROLE,
  'bar-mixology': BAR_MIXOLOGY_ROLE,
  'barman-mixologie': BAR_MIXOLOGY_ROLE,
  'responsable-bar-restaurant': RESPONSABLE_BAR_ROLE,
  receptionniste: AUDIT_NUIT_RECEPTIONNISTE_ROLE,
  'receptionniste-metier': AUDIT_NUIT_RECEPTIONNISTE_ROLE,
  'audit-nuit': AUDIT_NUIT_RECEPTIONNISTE_ROLE,
  'night-auditor': AUDIT_NUIT_RECEPTIONNISTE_ROLE,
  concierge: CONCIERGE_ROLE,
  'concierge-metier': CONCIERGE_ROLE,
  'chef-de-reception': CHEF_RECEPTION_ROLE,
  'anglais-tourisme-hotellerie': ANGLAIS_ROLE,
  'anglais-debutant': ANGLAIS_ROLE,
  'anglais-intermediaire': ANGLAIS_ROLE,
  'directeur-hotel': DIRECTEUR_HOTEL_ROLE,
  'directeur-restaurant': DIRECTEUR_RESTAURANT_ROLE,
  'chef-cuisine': CHEF_CUISINE_ROLE,
  'chef-de-rang': CHEF_DE_RANG_ROLE,
};

/**
 * Contenu enrichi affiché sur chaque page métier : compétences développées,
 * public visé et perspectives de carrière, indexé par id (avec alias).
 */
const GOUVERNANTE_EXTRA = {
  competences: [
    "Sens du leadership inspirant capable de fédérer une équipe autour d'objectifs de qualité",
    "Esprit d'analyse pour identifier les axes d'amélioration continue du service",
    "Maîtrise des outils de gestion hôtelière (logiciels de housekeeping, reporting)",
    "Capacité à former et transmettre les bons gestes aux nouvelles recrues",
    "Aisance relationnelle avec une clientèle internationale exigeante",
    "Gestion du stress et prise de décision rapide en période de forte activité",
  ],
  publicVise: "Ce parcours s'adresse aux professionnels de l'hôtellerie (valets, femmes de chambre, réceptionnistes) souhaitant évoluer vers l'encadrement, aux personnes en reconversion attirées par un secteur en croissance constante, ainsi qu'aux jeunes diplômés visant un métier de management opérationnel à forte employabilité. Sens de l'organisation, exigence, leadership naturel et goût prononcé pour le service et le détail sont les qualités recherchées.",
  perspectives: [
    "Gouvernante Générale dans des hôtels 4 et 5 étoiles, resorts et établissements de luxe",
    "Évolution vers des postes de Direction Hébergement",
    "Opportunités dans les chaînes hôtelières internationales présentes en Afrique",
    "Un métier recherché : les établissements haut de gamme peinent à trouver des profils formés aux standards internationaux",
  ],
};
const VALET_EXTRA = {
  competences: [
    "Endurance physique et rythme de travail soutenu sur l'ensemble d'une journée",
    "Sens esthétique pour une présentation impeccable des espaces",
    "Autonomie et fiabilité dans l'exécution des tâches sans supervision constante",
    "Capacité d'adaptation aux exigences spécifiques de chaque établissement",
    "Ponctualité et rigueur dans le respect des plannings de nettoyage",
  ],
  publicVise: "Cette formation s'adresse à toute personne souhaitant intégrer rapidement le secteur de l'hébergement hôtelier : débutants motivés, personnes en reconversion ou professionnels souhaitant structurer leur pratique. Minutie, discrétion, endurance physique et goût du travail bien fait sont les qualités attendues.",
  perspectives: [
    "Valet ou Femme de chambre dans des hôtels 4 et 5 étoiles",
    "Évolution vers les postes de Chef d'Étage ou Gouvernante Générale",
    "Intégration dans des resorts, palaces et résidences de standing",
    "Un premier métier stable et recherché partout en Côte d'Ivoire",
  ],
};
const EQUIPIER_ETAGE_EXTRA = {
  competences: [
    "Résistance physique adaptée à un travail actif sur de grands espaces",
    "Esprit d'équipe et entraide au sein du service technique et hébergement",
    "Sens des responsabilités face à la sécurité des lieux publics",
    "Capacité d'apprentissage rapide des nouveaux protocoles et équipements",
    "Ponctualité et assiduité, qualités clés pour démarrer une carrière hôtelière",
  ],
  publicVise: "Ce métier convient aux personnes rigoureuses, endurantes et soucieuses de l'hygiène publique, qu'elles débutent dans le secteur ou souhaitent s'y réorienter. Aucune expérience préalable n'est exigée : seuls le sérieux et la motivation comptent.",
  perspectives: [
    "Équipier d'étage ou Agent sanitaire en hôtellerie, résidences ou grands complexes",
    "Évolution vers les postes de Valet / Femme de chambre puis Chef d'Étage",
    "Débouchés dans les grands établissements et complexes touristiques",
    "Une porte d'entrée solide vers l'ensemble des métiers de l'hébergement",
  ],
};
const CHEF_ETAGE_EXTRA = {
  competences: [
    "Capacité à motiver et fédérer une équipe autour des standards de l'établissement",
    "Sens de l'anticipation pour prévenir les dysfonctionnements avant qu'ils n'affectent le client",
    "Aptitude à former les nouveaux collaborateurs aux méthodes de travail",
    "Réactivité et sang-froid face aux imprévus opérationnels",
    "Vision globale du fonctionnement de l'hébergement au sein de l'hôtel",
  ],
  publicVise: "Cette formation s'adresse aux professionnels de l'étage souhaitant accéder à un premier poste d'encadrement, ainsi qu'aux profils organisés et rigoureux en reconversion vers le management hôtelier opérationnel.",
  perspectives: [
    "Chef d'Étage dans des hôtels 4 et 5 étoiles",
    "Évolution vers Gouvernante Générale puis Direction Hébergement",
    "Postes à responsabilité dans les chaînes hôtelières internationales",
    "Un tremplin naturel vers le management de l'hébergement",
  ],
};
const SERVEUR_EXTRA = {
  competences: [
    "Mémorisation rapide des commandes, des menus et des préférences clients",
    "Élégance de la présentation et du maintien en salle",
    "Résistance au rythme intense du service et au travail debout prolongé",
    "Esprit d'équipe avec la cuisine et les autres postes de salle",
    "Capacité à créer une expérience chaleureuse et personnalisée",
  ],
  publicVise: "Ce métier s'adresse aux personnes dynamiques, souriantes et à l'aise avec le contact client, qu'elles débutent dans la restauration ou souhaitent professionnaliser une expérience déjà acquise. Résistance au rythme du service et sens de l'élégance sont des atouts majeurs.",
  perspectives: [
    "Serveur dans la restauration haut de gamme",
    "Évolution vers Chef de rang puis Maître d'hôtel",
    "Intégration dans les hôtels, restaurants gastronomiques et palaces",
    "Un métier ouvrant sur de nombreuses opportunités à l'international",
  ],
};
const MAITRE_HOTEL_EXTRA = {
  competences: [
    "Charisme et autorité naturelle pour diriger une équipe en service",
    "Sens aigu du protocole et des codes de la restauration haut de gamme",
    "Capacité à anticiper les besoins d'une clientèle exigeante avant même la demande",
    "Aisance dans plusieurs langues pour une clientèle internationale",
    "Esprit commercial pour valoriser la carte et fidéliser les clients",
  ],
  publicVise: "Cette formation s'adresse aux serveurs expérimentés souhaitant évoluer vers l'encadrement, ainsi qu'aux profils dotés d'un leadership naturel et d'un goût affirmé pour le service haut de gamme et le relationnel client.",
  perspectives: [
    "Maître d'Hôtel dans des restaurants gastronomiques et hôtels de luxe",
    "Évolution vers Chef de Service ou Directeur de Restauration",
    "Opportunités dans les palaces et grandes chaînes internationales",
    "Un poste clé, très recherché dans la restauration haut de gamme",
  ],
};
const COMMIS_CUISINE_EXTRA = {
  competences: [
    "Rapidité d'exécution sous pression pendant les coups de feu",
    "Curiosité culinaire et envie d'apprendre auprès des chefs de partie",
    "Endurance physique et capacité à rester concentré sur de longs services",
    "Esprit de brigade — discipline, respect de la hiérarchie et entraide",
    "Créativité naissante dans la présentation des assiettes",
  ],
  publicVise: "Ce métier s'adresse aux passionnés de cuisine, débutants ou en reconversion, prêts à s'investir dans un parcours exigeant. Rigueur, rapidité, résistance physique et goût du travail en brigade sont indispensables.",
  perspectives: [
    "Commis de cuisine dans des restaurants, hôtels et palaces",
    "Évolution vers Chef de partie puis Chef de cuisine",
    "Intégration dans les brigades de la haute gastronomie africaine et internationale",
    "Un tremplin vers une carrière culinaire durable et reconnue",
  ],
};
const BAR_MIXOLOGY_EXTRA = {
  competences: [
    "Créativité et sens esthétique dans la présentation des cocktails",
    "Aisance relationnelle pour créer une ambiance conviviale au bar",
    "Rapidité gestuelle et précision des dosages sous forte affluence",
    "Culture des spiritueux et des tendances internationales de la mixologie",
    "Sens des responsabilités dans le service de l'alcool",
  ],
  publicVise: "Cette formation s'adresse aux personnes créatives, sociables et rigoureuses souhaitant exercer un métier technique et valorisant au contact direct de la clientèle, dans les bars d'hôtels, restaurants ou établissements de nuit.",
  perspectives: [
    "Barman ou spécialiste en Mixologie dans hôtels, bars et restaurants",
    "Évolution vers Responsable Bar ou Chef Barman",
    "Participation à des compétitions de mixologie et réseaux professionnels",
    "Un métier créatif en forte demande dans l'hôtellerie de loisirs",
  ],
};
const RESPONSABLE_BAR_EXTRA = {
  competences: [
    "Esprit entrepreneurial et sens des affaires appliqué à la restauration",
    "Capacité à repérer les tendances et à innover sur l'offre boissons",
    "Leadership motivant pour une équipe souvent jeune et créative",
    "Rigueur analytique dans le suivi des indicateurs de performance",
    "Sens du contact pour fidéliser une clientèle régulière",
  ],
  publicVise: "Ce parcours s'adresse aux professionnels du bar ou de la restauration souhaitant évoluer vers un poste de management, ainsi qu'aux profils entrepreneuriaux intéressés par la gestion commerciale d'un espace bar.",
  perspectives: [
    "Responsable Bar dans des hôtels, restaurants et établissements de nuit",
    "Évolution vers la Direction de la Restauration ou l'ouverture d'un établissement",
    "Opportunités dans les chaînes hôtelières et groupes de restauration",
    "Un poste stratégique à la croisée du management et de la créativité",
  ],
};
const AUDIT_NUIT_RECEPTIONNISTE_EXTRA = {
  competences: [
    "Polyvalence pour gérer plusieurs tâches simultanément sans perdre en qualité",
    "Sens de l'écoute et de l'empathie face à des demandes variées",
    "Maîtrise des outils numériques et adaptation rapide aux nouveaux logiciels",
    "Patience et courtoisie même dans les situations tendues",
    "Esprit d'initiative pour résoudre les problèmes sans attendre de consignes",
    "Sens de l'organisation pour travailler seul(e) avec efficacité et méthode",
    "Discrétion et calme à toute épreuve, même en situation délicate",
    "Rigueur mathématique et attention aux détails dans les chiffres",
    "Capacité à rester vigilant et opérationnel durant les heures nocturnes",
    "Esprit de synthèse pour transmettre une information claire à l'équipe du matin"
  ],
  publicVise: "Ce métier convient aux personnes organisées, polyvalentes et à l'aise avec le contact client et les outils informatiques, qu'elles débutent dans l'hôtellerie ou souhaitent s'y professionnaliser. Cette formation s'adresse aux personnes autonomes, rigoureuses et à l'aise avec les chiffres, capables de travailler seules de nuit avec calme et professionnalisme.",
  perspectives: [
    "Réceptionniste dans des hôtels, resorts et établissements de standing",
    "Agent d'Audit de Nuit dans des hôtels de toutes catégories",
    "Évolution vers Chef de Réception puis Direction Hébergement",
    "Opportunités dans les chaînes hôtelières internationales",
    "Opportunités dans les établissements ouverts 24h/24",
    "Un métier polyvalent, porte d'entrée vers de nombreuses carrières hôtelières",
    "Un métier recherché pour sa fiabilité et son autonomie"
  ],
};
const CONCIERGE_EXTRA = {
  competences: [
    "Excellente culture générale et connaissance fine de la destination",
    "Sens du service sur-mesure et souci du détail personnalisé",
    "Diplomatie et discrétion absolue avec une clientèle privilégiée",
    "Créativité pour transformer chaque demande en expérience mémorable",
    "Aisance relationnelle et multilinguisme pour une clientèle internationale",
  ],
  publicVise: "Ce métier s'adresse aux personnes curieuses, cultivées et sociables, disposant d'un excellent sens du service et d'un vaste réseau relationnel, ou souhaitant le développer activement.",
  perspectives: [
    "Concierge dans des hôtels de luxe, palaces et résidences haut de gamme",
    "Évolution vers Responsable Client ou Chef Concierge",
    "Intégration aux réseaux internationaux de conciergerie",
    "Un métier prestigieux au cœur de l'expérience client",
  ],
};
const CHEF_RECEPTION_EXTRA = {
  competences: [
    "Vision commerciale et sens de la performance orientée résultats",
    "Aptitude à former et faire progresser une équipe d'accueil",
    "Sang-froid et diplomatie dans la gestion des situations sensibles",
    "Esprit d'analyse pour optimiser le taux d'occupation et les tarifs",
    "Sens de la coordination transversale entre les services de l'hôtel",
  ],
  publicVise: "Cette formation s'adresse aux réceptionnistes expérimentés souhaitant évoluer vers l'encadrement, ainsi qu'aux profils organisés et orientés résultats désireux de piloter un service accueil.",
  perspectives: [
    "Chef de Réception dans des hôtels 4 et 5 étoiles",
    "Évolution vers Direction Hébergement puis Direction d'Hôtel",
    "Opportunités dans les chaînes hôtelières internationales",
    "Un poste stratégique à la jonction du commercial et de l'opérationnel",
  ],
};
const ANGLAIS_EXTRA = {
  competences: [
    "Confiance à l'oral, même face à des interlocuteurs natifs exigeants",
    "Capacité d'écoute active pour comprendre différents accents et contextes",
    "Aisance à improviser une réponse professionnelle en toute situation",
    "Autonomie dans l'apprentissage continu d'une langue vivante",
    "Ouverture culturelle et adaptabilité face à une clientèle internationale",
  ],
  publicVise: "Ce programme s'adresse à tous les professionnels et futurs professionnels de l'hôtellerie, quel que soit leur niveau de départ, souhaitant évoluer avec aisance face à une clientèle internationale.",
  perspectives: [
    "Meilleure employabilité dans tous les métiers de l'hôtellerie",
    "Accès facilité aux établissements internationaux et de luxe",
    "Préparation aux certifications d'anglais professionnel reconnues",
    "Un atout décisif pour évoluer vers des postes à responsabilité",
  ],
};
const DIRECTEUR_HOTEL_EXTRA = {
  competences: [
    "Vision stratégique et capacité à fixer un cap clair pour l'établissement",
    "Leadership inspirant capable de fédérer des équipes multiculturelles",
    "Sens aigu des chiffres et de la rentabilité d'un centre de profit",
    "Diplomatie et posture de représentation face aux partenaires et investisseurs",
    "Capacité à incarner et transmettre une culture d'excellence à tous les niveaux",
  ],
  publicVise: "Cette formation de haut niveau s'adresse aux cadres expérimentés de l'hôtellerie souhaitant accéder à la direction générale, ainsi qu'aux profils à fort potentiel de leadership visant une carrière de dirigeant.",
  perspectives: [
    "Directeur ou Directrice d'hôtels 4 et 5 étoiles, resorts et palaces",
    "Postes de direction au sein de groupes hôteliers internationaux",
    "Évolution vers des fonctions de direction régionale ou de groupe",
    "Un sommet de carrière accessible aux profils les plus déterminés",
  ],
};

const DIRECTEUR_RESTAURANT_EXTRA = {
  competences: [
    "Vision stratégique et sens des affaires appliqué à la restauration",
    "Leadership capable de fédérer des équipes de salle et de cuisine",
    "Sens aigu des chiffres, des coûts matières et de la rentabilité",
    "Diplomatie et posture de représentation face aux partenaires et investisseurs",
    "Capacité à incarner et transmettre une culture d'excellence à tous les niveaux",
  ],
  publicVise: "Cette formation de haut niveau s'adresse aux professionnels expérimentés de la restauration souhaitant accéder à la direction générale, ainsi qu'aux profils entrepreneuriaux visant l'ouverture ou la gestion d'un établissement.",
  perspectives: [
    "Directeur ou Directrice de restaurants indépendants ou de chaînes",
    "Postes de direction au sein de groupes de restauration",
    "Évolution vers la direction de plusieurs établissements ou d'un groupe",
    "Un sommet de carrière accessible aux profils les plus déterminés",
  ],
};
const CHEF_CUISINE_EXTRA = {
  competences: [
    "Créativité culinaire et capacité à développer une identité de cuisine propre",
    "Leadership et exigence pour diriger une brigade au quotidien",
    "Rigueur dans la gestion des coûts matières et des approvisionnements",
    "Sens aigu de l'hygiène et de la sécurité alimentaire (HACCP)",
    "Résistance au stress et à la cadence intense des services",
  ],
  publicVise: "Ce parcours s'adresse aux professionnels de cuisine expérimentés (chefs de partie, seconds) souhaitant accéder à la direction d'une brigade, ainsi qu'aux passionnés de gastronomie visant un poste à forte responsabilit�� créative.",
  perspectives: [
    "Chef de Cuisine dans des restaurants, hôtels et palaces",
    "Évolution vers Chef Ex��cutif ou Directeur de la Restauration",
    "Intégration dans les brigades de la haute gastronomie africaine et internationale",
    "Un métier de prestige au cœur de l'identité culinaire d'un établissement",
  ],
};
const CHEF_DE_RANG_EXTRA = {
  competences: [
    "Excellente mémoire et sens du détail dans le suivi de plusieurs tables",
    "Élégance du geste et du maintien tout au long du service",
    "Connaissance fine des mets, des vins et des accords mets-vins",
    "Aisance commerciale pour conseiller et valoriser la carte",
    "Résistance au rythme intense du service et sens de l'anticipation",
  ],
  publicVise: "Ce métier s'adresse aux serveurs expérimentés souhaitant se spécialiser et gagner en autonomie sur un rang de tables, ainsi qu'aux passionnés de restauration haut de gamme désireux de maîtriser l'art du service à la française.",
  perspectives: [
    "Chef de Rang dans des restaurants gastronomiques, hôtels et palaces",
    "Évolution vers Maître d'Hôtel puis Directeur de Restaurant",
    "Intégration dans les établissements étoilés et de haute restauration",
    "Un métier valorisant, porte d'entrée vers l'encadrement en salle",
  ],
};

const METIER_EXTRA = {
  gouvernante: GOUVERNANTE_EXTRA,
  'gouvernant-generale': GOUVERNANTE_EXTRA,
  'valet-femme-chambre': VALET_EXTRA,
  'femme-de-chambre-valet': VALET_EXTRA,
  'equipier-etage': EQUIPIER_ETAGE_EXTRA,
  'chef-detage': CHEF_ETAGE_EXTRA,
  'serveur-hotesse': SERVEUR_EXTRA,
  'serveur-hote-accueil': SERVEUR_EXTRA,
  'maitre-hotel': MAITRE_HOTEL_EXTRA,
  'maitre-dhotel-chef-service': MAITRE_HOTEL_EXTRA,
  'commis-cuisine': COMMIS_CUISINE_EXTRA,
  'commis-cuisine-metier': COMMIS_CUISINE_EXTRA,
  'bar-mixology': BAR_MIXOLOGY_EXTRA,
  'barman-mixologie': BAR_MIXOLOGY_EXTRA,
  'responsable-bar-restaurant': RESPONSABLE_BAR_EXTRA,
  receptionniste: AUDIT_NUIT_RECEPTIONNISTE_EXTRA,
  'receptionniste-metier': AUDIT_NUIT_RECEPTIONNISTE_EXTRA,
  'audit-nuit': AUDIT_NUIT_RECEPTIONNISTE_EXTRA,
  'night-auditor': AUDIT_NUIT_RECEPTIONNISTE_EXTRA,
  concierge: CONCIERGE_EXTRA,
  'concierge-metier': CONCIERGE_EXTRA,
  'chef-de-reception': CHEF_RECEPTION_EXTRA,
  'anglais-tourisme-hotellerie': ANGLAIS_EXTRA,
  'anglais-debutant': ANGLAIS_EXTRA,
  'anglais-intermediaire': ANGLAIS_EXTRA,
  'directeur-hotel': DIRECTEUR_HOTEL_EXTRA,
  'directeur-restaurant': DIRECTEUR_RESTAURANT_EXTRA,
  'chef-cuisine': CHEF_CUISINE_EXTRA,
  'chef-de-rang': CHEF_DE_RANG_EXTRA,
};

const HeroSlider = ({ setCurrentPage }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title1: "Former l'élite africaine",
      title2: "de l'hospitalité",
      title3: "et de la restauration",
      subtitle: "Double certification internationale (Côte d'Ivoire & Australie) et stage de 6 mois garanti dans les plus grands hôtels.",
      image: heroSlide1Img
    },
    {
      title1: "Apprendre en classe,",
      title2: "Pratiquer en hôtel,",
      title3: "Réussir en entreprise",
      subtitle: "Des infrastructures modernes, un corps professoral d'exception et une insertion professionnelle rapide.",
      image: heroSlide2Img
    }
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative text-white min-h-[85vh] flex items-center overflow-hidden bg-[#032b5f]">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            currentSlide === index ? 'opacity-100 z-0' : 'opacity-0 z-[-1]'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/25 to-transparent z-10"></div>
          <div 
            className="absolute inset-0 bg-cover bg-center z-0 scale-105 transition-transform duration-[10000ms] ease-linear"
            style={{ 
              backgroundImage: `url('${slide.image}')`,
              transform: currentSlide === index ? 'scale(1.1)' : 'scale(1)' 
            }}
          ></div>
        </div>
      ))}

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20 mt-10">
        <div className="max-w-3xl">
          <div className="flex items-center gap-4 mb-8">
            <span className="h-px w-12 bg-[#C9A44C]"></span>
            <span className="text-[#C9A44C] text-[11px] uppercase tracking-[0.42em] font-medium">
              Institut d'Excellence — Hôtellerie &amp; Restauration
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-semibold leading-[1.05] mb-8">
            <span className="block">{slides[currentSlide].title1}</span>
            <span className="block">{slides[currentSlide].title2}</span>
            <span className="block italic text-[#C9A44C]">
              {slides[currentSlide].title3}
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/80 font-light mb-12 max-w-2xl leading-relaxed border-l border-[#C9A44C]/50 pl-6">
            {slides[currentSlide].subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => setCurrentPage('contact')}
              className="bg-[#C9A44C] text-[#032b5f] px-10 py-5 font-semibold hover:bg-[#dbb85f] transition-all flex items-center justify-center uppercase text-[11px] tracking-[0.22em] shadow-xl"
            >
              Je candidate maintenant
              <ChevronRight className="ml-2 w-4 h-4" />
            </button>
            <button 
              onClick={() => setCurrentPage('formations')}
              className="border border-white/40 text-white px-10 py-5 font-semibold hover:bg-white hover:text-[#032b5f] transition-all uppercase text-[11px] tracking-[0.22em] text-center backdrop-blur-sm"
            >
              Explorer nos formations
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-8">
            <a
              href="https://www.facebook.com/VoomnetFormation"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 bg-[#1877F2] text-white px-5 py-3 rounded-full font-semibold text-[12px] tracking-[0.08em] uppercase hover:bg-[#0f62c4] hover:scale-105 transition-all shadow-lg"
              aria-label="Suivez-nous sur Facebook"
            >
              <Facebook className="w-4 h-4" />
              Facebook
            </a>
            <a
              href="https://www.youtube.com/@voomnetformation6911"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 bg-[#FF0000] text-white px-5 py-3 rounded-full font-semibold text-[12px] tracking-[0.08em] uppercase hover:bg-[#cc0000] hover:scale-105 transition-all shadow-lg"
              aria-label="Regardez-nous sur YouTube"
            >
              <Youtube className="w-4 h-4" />
              YouTube
            </a>
          </div>
        </div>
      </div>

    </div>
  );
};

const Navigation = ({ currentPage, setCurrentPage, isMenuOpen, setIsMenuOpen }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMetiersDropdown, setShowMetiersDropdown] = useState(false);

  const navLinkClass = (active) =>

    `relative h-full flex items-center whitespace-nowrap uppercase text-[11px] 2xl:text-[12px] tracking-[0.04em] 2xl:tracking-[0.08em] font-medium transition-colors duration-200 after:absolute after:left-0 after:right-0 after:bottom-[-1px] after:h-[2px] after:bg-[#C9A44C] after:origin-left after:transition-transform after:duration-300 ${
      active
        ? 'text-[#032b5f] after:scale-x-100'
        : 'text-[#032b5f]/70 hover:text-[#032b5f] after:scale-x-0 hover:after:scale-x-100'
    }`;


  return (
    <nav className="fixed top-0 left-0 w-full z-50 transition-all duration-300">
      {/* Bandeau supérieur */}
       <div className="block bg-[#021d3b] text-white/90 border-b border-[#C9A44C]/30">
         <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
           <div className="flex items-center justify-between h-9 lg:h-10 text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.1em]">
             <div className="flex items-center gap-3 sm:gap-6 min-w-0">
               <a href="tel:+2250501690202" className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap font-semibold hover:text-[#C9A44C] transition-colors">
                 <Phone className="w-3.5 h-3.5 text-[#C9A44C] shrink-0" />
                 +225 05 01 69 02 02
               </a>
               <a href="tel:+2252724404420" className="hidden md:flex items-center gap-1.5 sm:gap-2 whitespace-nowrap font-semibold hover:text-[#C9A44C] transition-colors">
                 <Phone className="w-3.5 h-3.5 text-[#C9A44C] shrink-0" />
                 27 24 404 420
               </a>
               <a href="mailto:contact@voomnetformation.ci" className="hidden sm:flex items-center gap-2 min-w-0 hover:text-[#C9A44C] transition-colors">
                 <Mail className="w-3.5 h-3.5 text-[#C9A44C] shrink-0" />
                 <span className="truncate">contact@voomnetformation.ci</span>
               </a>
             </div>

           </div>
         </div>
       </div>


       <div className="bg-[#FBFAF7]/95 backdrop-blur-md border-b border-[#032b5f]/10 shadow-[0_2px_20px_rgba(3,43,95,0.07)]">
         <div className="max-w-[96rem] mx-auto px-3 sm:px-6 lg:px-3 xl:px-5">
           <div className="flex justify-between flex-nowrap h-[64px] lg:h-[72px] overflow-hidden">
              <div className="flex items-center cursor-pointer mr-1.5 min-[380px]:mr-2 sm:mr-6 lg:mr-2 2xl:mr-5 shrink-0" onClick={() => setCurrentPage('home')}>
               <div className="flex items-center min-w-0">
                 <img
                   src={logoVoomnet}
                   alt="Logo de l'établissement"
                   className="h-10 min-[380px]:h-11 sm:h-12 lg:h-[54px] xl:h-[58px] 2xl:h-[62px] w-auto max-w-[min(78vw,360px)] 2xl:max-w-[420px] object-contain object-left flex-shrink-0"
                 />
              </div>
            </div>

            <div className="hidden xl:flex items-center h-full min-w-0 flex-1">
              <div className="flex items-center justify-center gap-1 xl:gap-2 2xl:gap-4 h-full min-w-0 flex-1 overflow-visible">
              <button
                onClick={() => setCurrentPage('home')}
                className={navLinkClass(currentPage === 'home')}
              >
                Accueil
              </button>

              <div
                className="relative h-full flex items-center"
                onMouseEnter={() => setShowDropdown(true)}
                onMouseLeave={() => setShowDropdown(false)}
              >
                <button
                  onClick={() => setCurrentPage('formations')}
                  className={navLinkClass(currentPage === 'formations' || currentPage.startsWith('pole-'))}
                >
                  <span className="hidden xl:inline">Nos Formations</span>
                  <span className="xl:hidden">Formations</span>
                  <ChevronDown className={`w-3.5 h-3.5 ml-1 transition-transform duration-300 ${showDropdown ? 'rotate-180' : ''}`} />
                </button>

                {showDropdown && (
                  <div className="absolute top-[100%] left-0 w-80 bg-white shadow-2xl rounded-b-2xl overflow-hidden border-t-2 border-[#C9A44C] z-50">
                    <div className="py-2">
                      <button
                        onClick={() => { setCurrentPage('formations'); setShowDropdown(false); }}
                        className="w-full text-left px-5 py-3 text-xs font-bold text-[#032b5f] hover:bg-slate-50 border-b border-gray-100 uppercase tracking-[0.14em] flex items-center justify-between"
                      >
                        Tous les Pôles <ChevronRight className="w-4 h-4 text-[#C9A44C]" />
                      </button>
                      {FORMATIONS.map(pole => (
                        <button
                          key={pole.id}
                          onClick={() => { setCurrentPage(`pole-${pole.id}`); setShowDropdown(false); }}
                          className="w-full text-left px-5 py-3 text-sm text-gray-700 hover:text-[#C9A44C] hover:bg-[#C9A44C]/10 transition-colors flex items-center font-medium group"
                        >
                          <span className="w-6 h-6 mr-3 flex items-center justify-center text-[#032b5f] group-hover:text-[#C9A44C]">
                            {pole.icon}
                          </span>
                          {pole.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div
                className="relative h-full flex items-center"
                onMouseEnter={() => setShowMetiersDropdown(true)}
                onMouseLeave={() => setShowMetiersDropdown(false)}
              >
                <button
                  onClick={() => setCurrentPage('metiers')}
                  className={navLinkClass(currentPage === 'metiers' || currentPage === 'metiers-management' || currentPage === 'metiers-agents' || currentPage === 'metiers-langues')}
                >
                  Métiers
                  <ChevronDown className={`w-3.5 h-3.5 ml-1 transition-transform duration-300 ${showMetiersDropdown ? 'rotate-180' : ''}`} />
                </button>

                {showMetiersDropdown && (
                  <div className="absolute top-[100%] left-0 w-80 bg-white shadow-2xl rounded-b-2xl overflow-hidden border-t-2 border-[#C9A44C] z-50">
                    <div className="py-2">
                      <button
                        onClick={() => { setCurrentPage('metiers'); setShowMetiersDropdown(false); }}
                        className="w-full text-left px-5 py-3 text-xs font-bold text-[#032b5f] hover:bg-slate-50 border-b border-gray-100 uppercase tracking-[0.14em] flex items-center justify-between"
                      >
                        Tous les Métiers <ChevronRight className="w-4 h-4 text-[#C9A44C]" />
                      </button>
                      {Object.entries(METIER_CATEGORIES).map(([key, info]) => (
                        <button
                          key={key}
                          onClick={() => { setCurrentPage(info.page); setShowMetiersDropdown(false); }}
                          className="w-full text-left px-5 py-3 text-sm text-gray-700 hover:text-[#C9A44C] hover:bg-[#C9A44C]/10 transition-colors font-medium"
                        >
                          {info.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setCurrentPage('tarifs')}
                className={navLinkClass(currentPage === 'tarifs')}
              >
                Coût de la formation
              </button>

              <button
                onClick={() => setCurrentPage('about')}
                className={navLinkClass(currentPage === 'about')}
              >
                À Propos
              </button>
              <button
                onClick={() => setCurrentPage('contact')}
                className={navLinkClass(currentPage === 'contact')}
              >
                Contact
              </button>
              <button
                onClick={() => setCurrentPage('rendez-vous')}
                className={navLinkClass(currentPage === 'rendez-vous')}
              >
                Rendez-vous
              </button>
             </div>

                <div className="flex items-center h-full ml-2 gap-2 pl-3 border-l border-[#032b5f]/10 shrink-0">
                 <LanguageSwitcher />
                 <button
                   onClick={() => setCurrentPage('contact')}
                    className="bg-[#032b5f] text-white px-4 2xl:px-5 py-3 rounded-lg font-semibold hover:bg-[#C9A44C] hover:text-[#032b5f] hover:shadow-lg transition-all duration-300 uppercase text-[11px] 2xl:text-xs tracking-[0.08em] whitespace-nowrap"
                 >
                   S'inscrire
                 </button>
               </div>
            </div>

            <div className="xl:hidden flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-3 shrink-0">
              <LanguageSwitcher />
              <button
                onClick={() => setCurrentPage('contact')}
                className="flex h-10 items-center justify-center gap-1.5 bg-[#032b5f] text-white px-2.5 sm:px-4 rounded-lg font-semibold hover:bg-[#C9A44C] hover:text-[#032b5f] transition-all duration-300 uppercase text-[10px] sm:text-xs tracking-[0.05em] whitespace-nowrap shrink-0"
                aria-label="S'inscrire"
              >
                <UserPlus className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">S'inscrire</span>
              </button>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex h-10 w-10 items-center justify-center text-[#032b5f] hover:text-[#C9A44C] rounded-lg border border-[#032b5f]/15 shrink-0"
                aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X className="h-5 w-5 min-[380px]:h-6 min-[380px]:w-6 sm:h-7 sm:w-7" /> : <Menu className="h-5 w-5 min-[380px]:h-6 min-[380px]:w-6 sm:h-7 sm:w-7" />}
              </button>
            </div>
          </div>
        </div>
      </div>


          <div className={`xl:hidden bg-white border-t border-gray-100 shadow-2xl transition-all duration-300 ${isMenuOpen ? 'max-h-[calc(100dvh-100px)] overflow-y-auto overscroll-contain py-4' : 'max-h-0 overflow-hidden'}`}>
        <div className="px-4 space-y-2 max-w-2xl mx-auto">
          <a href="tel:+2250501690202" className="flex items-center justify-center w-full bg-[#C9A44C]/10 text-[#032b5f] px-4 py-3 rounded-xl text-base font-bold mb-2 border border-[#C9A44C]/25">
            <Phone className="w-5 h-5 mr-2 text-[#C9A44C]" />
            +225 05 01 69 02 02
          </a>
          <a href="tel:+2252724404420" className="flex items-center justify-center w-full bg-[#C9A44C]/10 text-[#032b5f] px-4 py-3 rounded-xl text-base font-bold mb-2 border border-[#C9A44C]/25">
            <Phone className="w-5 h-5 mr-2 text-[#C9A44C]" />
            27 24 404 420
          </a>
          <button
            onClick={() => { setCurrentPage('home'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'home' ? 'bg-[#C9A44C]/15 text-[#032b5f]' : 'text-[#032b5f]'}`}
          >
            Accueil
          </button>
          
          <div className="py-1">
            <button
              onClick={() => { setCurrentPage('formations'); setIsMenuOpen(false); }}
              className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'formations' ? 'bg-[#C9A44C]/15 text-[#032b5f]' : 'text-[#032b5f]'}`}
            >
              Toutes les Formations
            </button>
            <div className="pl-4 space-y-1 mt-1 border-l-2 border-[#C9A44C]/25 ml-4">
              {FORMATIONS.map(pole => (
                <button
                  key={pole.id}
                  onClick={() => { setCurrentPage(`pole-${pole.id}`); setIsMenuOpen(false); }}
                  className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium ${currentPage === `pole-${pole.id}` ? 'text-[#032b5f] bg-[#C9A44C]/15' : 'text-gray-600'}`}
                >
                  {pole.title}
                </button>
              ))}
            </div>
          </div>
          <div className="py-1">
            <button
              onClick={() => { setCurrentPage('metiers'); setIsMenuOpen(false); }}
              className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'metiers' ? 'bg-[#C9A44C]/15 text-[#032b5f]' : 'text-[#032b5f]'}`}
            >
              Tous les Métiers
            </button>
            <div className="pl-4 space-y-1 mt-1 border-l-2 border-[#C9A44C]/25 ml-4">
              {Object.entries(METIER_CATEGORIES).map(([key, info]) => (
                <button
                  key={key}
                  onClick={() => { setCurrentPage(info.page); setIsMenuOpen(false); }}
                  className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium ${currentPage === info.page ? 'text-[#032b5f] bg-[#C9A44C]/15' : 'text-gray-600'}`}
                >
                  {info.title}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => { setCurrentPage('tarifs'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'tarifs' ? 'bg-[#C9A44C]/15 text-[#032b5f]' : 'text-[#032b5f]'}`}
          >
            Coût de la formation
          </button>

          <button
            onClick={() => { setCurrentPage('about'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'about' ? 'bg-[#C9A44C]/15 text-[#032b5f]' : 'text-[#032b5f]'}`}
          >
            À Propos
          </button>
          <button
            onClick={() => { setCurrentPage('contact'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'contact' ? 'bg-[#C9A44C]/15 text-[#032b5f]' : 'text-[#032b5f]'}`}
          >
            Contact
          </button>
          <button
            onClick={() => { setCurrentPage('rendez-vous'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'rendez-vous' ? 'bg-[#C9A44C]/15 text-[#032b5f]' : 'text-[#032b5f]'}`}
          >
            Rendez-vous
          </button>

          <button
            onClick={() => { setCurrentPage('contact'); setIsMenuOpen(false); }}
            className="block w-full text-center bg-[#032b5f] text-white px-4 py-4 rounded-xl text-base font-bold uppercase tracking-wider mt-2 hover:bg-[#C9A44C] hover:text-[#032b5f] transition-colors"
          >
            S'inscrire
          </button>
        </div>
      </div>
    </nav>
  );
};

const Home = ({ setCurrentPage }) => (
  <div className="animate-fade-in">
    <HeroSlider setCurrentPage={setCurrentPage} />

    <section className="bg-[#FBFAF7] py-20 sm:py-24" aria-labelledby="fondatrice-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-center">
          <div className="overflow-hidden rounded-3xl border border-[#C9A44C]/30 bg-white shadow-xl">
            <img loading="lazy" decoding="async"
              src={marieAudreyTadeImg}
              alt="Mme Marie-Audrey Tadé, consultante et formatrice en hôtellerie"
              className="w-full h-auto object-cover"
            />
          </div>
          <div>
            <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-3 block">Notre expertise</span>
            <h2 id="fondatrice-title" className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-5" style={{ fontFamily: "'Butler', serif" }}>
              Mme Marie-Audrey Tadé
            </h2>
            <p className="text-xl font-bold text-[#1f1a17] mb-5">
              Consultante &amp; Formatrice en Hôtellerie, Management &amp; Excellence Opérationnelle
            </p>
            <p className="text-gray-700 text-lg leading-relaxed mb-6">
              Avec plus de 20 années d'expérience internationale en Australie et en Côte d'Ivoire, elle accompagne les établissements hôteliers, structures touristiques et entreprises de restauration dans l'amélioration de leur performance opérationnelle, la qualité de leurs services et le développement des compétences de leurs équipes.
            </p>
            <div className="border-l-4 border-[#C9A44C] pl-5">
              <h3 className="text-lg font-bold text-[#032b5f] mb-3">Spécialisations</h3>
              <ul className="space-y-2 text-gray-700 text-base md:text-lg">
                <li>Formation professionnelle bilingue français-anglais : conception pédagogique et évaluation des compétences</li>
                <li>Excellence opérationnelle : audit qualité, conformité HACCP et standards internationaux</li>
                <li>Management : leadership d'équipe, supervision opérationnelle et gestion de service</li>
                <li>Consultance stratégique : diagnostic opérationnel, recommandations et accompagnement du changement</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Galerie Visuelle Dynamique (Images entières avec descriptions) */}
    <div className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Immersion & Savoir-faire</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>L'excellence en images</h2>
          <div className="w-20 h-px bg-[#C9A44C] mx-auto"></div>
        </div>

        <div className="space-y-20">
          {/* Item 1 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="group rounded-2xl shadow-xl overflow-hidden border border-gray-100 aspect-[4/3]">
              <img loading="lazy" decoding="async" 
                src={poleRestaurationImg} 
                alt="Gastronomie et Cuisine" 
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105" 
              />
            </div>
            <div>
              <span className="bg-violet-100 text-[#7C3AED] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">Pôle Cuisine (Production)</span>
              <h3 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-4 font-serif">Maîtrise de la haute gastronomie</h3>
              <p className="text-gray-600 leading-relaxed text-base md:text-lg mb-6">
                Nos étudiants sont formés directement dans des conditions réelles de cuisine professionnelle. De la sélection rigoureuse des produits frais jusqu'à l'art du dressage à l'assiette, chaque geste est guidé par des chefs renommés pour garantir une insertion réussie dans les brigades d'élite.
              </p>
              <button 
                onClick={() => setCurrentPage('pole-restauration')}
                className="inline-flex items-center text-[#7C3AED] font-bold uppercase tracking-wider text-sm hover:underline group"
              >
                Explorer le pôle Restauration <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Item 2 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <span className="bg-violet-100 text-[#7C3AED] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">Pôle Salle & Bar (Service)</span>
              <h3 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-4 font-serif">L'art de recevoir et du standing 5 étoiles</h3>
              <p className="text-gray-600 leading-relaxed text-base md:text-lg mb-6">
                Le raffinement, l'accueil personnalisé et la maîtrise de la mixologie font partie des piliers de notre enseignement. Apprenez à gérer les réceptions, le service à table d'exception et la sommellerie pour répondre aux attentes de la clientèle internationale exigeante.
              </p>
              <button 
                onClick={() => setCurrentPage('pole-restauration')}
                className="inline-flex items-center text-[#7C3AED] font-bold uppercase tracking-wider text-sm hover:underline group"
              >
                Explorer le pôle Restauration <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="group order-1 md:order-2 rounded-2xl shadow-xl overflow-hidden border border-gray-100 aspect-[4/3]">
              <img loading="lazy" decoding="async" 
                src={heroSlide2Img} 
                alt="Service Hôtelier" 
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105" 
              />
            </div>
          </div>

          {/* Item 3 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="group rounded-2xl shadow-xl overflow-hidden border border-gray-100 aspect-[4/3]">
              <img loading="lazy" decoding="async" 
                src={excellenceManagementImg} 
                alt="Management et Administration" 
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105" 
              />
            </div>
            <div>
              <span className="bg-violet-100 text-[#7C3AED] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">Management & Stratégie</span>
              <h3 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-4" style={{ fontFamily: "'Butler', serif" }}>Former les futurs gestionnaires d'établissements</h3>
              <p className="text-gray-600 leading-relaxed text-base md:text-lg mb-6">
                Au-delà de la technique pure, VOOMNET FORMATION forme les managers de demain capables de piloter la rentabilité, d'optimiser les plannings, d'assurer le management d'équipes et de garantir la performance globale d'un hôtel ou d'un restaurant haut de gamme.
              </p>
              <button 
                onClick={() => setCurrentPage('pole-administratif')}
                className="inline-flex items-center text-[#7C3AED] font-bold uppercase tracking-wider text-sm hover:underline group"
              >
                Explorer le pôle Administratif <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Item 4 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <span className="bg-violet-100 text-[#7C3AED] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">Brigades Internationales</span>
              <h3 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-4" style={{ fontFamily: "'Butler', serif" }}>Standards mondiaux et rigueur professionnelle</h3>
              <p className="text-gray-600 leading-relaxed text-base md:text-lg mb-6">
                Nos programmes s'inspirent des meilleures pratiques internationales du secteur culinaire et de l'hospitalité. Chaque étudiant apprend à travailler en synergie pour garantir des prestations impeccables, reconnues à l'échelle mondiale.
              </p>
              <button 
                onClick={() => setCurrentPage('formations')}
                className="inline-flex items-center text-[#7C3AED] font-bold uppercase tracking-wider text-sm hover:underline group"
              >
                Découvrir toutes nos formations <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="group order-1 md:order-2 rounded-2xl shadow-xl overflow-hidden border border-gray-100 aspect-[4/3]">
              <img loading="lazy" decoding="async" 
                src={standardsMondiauxImg} 
                alt="Chef en action et standards internationaux" 
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105" 
              />
            </div>
          </div>

          {/* Item 5 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="group rounded-2xl shadow-xl overflow-hidden border border-gray-100 aspect-[4/3]">
              <img loading="lazy" decoding="async" 
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqM0oga6Pi2GIRO3rzsrXzB0shGc-GXMXHDtvMvMwSgwU0zURyQ7iBG40&s=10" 
                alt="Formation Pratique et Pédagogie d'Excellence" 
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105" 
              />
            </div>
            <div>
              <span className="bg-violet-100 text-[#7C3AED] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">Pédagogie Avancée</span>
              <h3 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-4" style={{ fontFamily: "'Butler', serif" }}>Un apprentissage pratique axé sur la réussite</h3>
              <p className="text-gray-600 leading-relaxed text-base md:text-lg mb-6">
                Chaque session de formation combine des ateliers pratiques intensifs et un encadrement personnalisé. Nous mettons l'accent sur la maîtrise des outils professionnels et la confiance en soi pour garantir une insertion professionnelle immédiate.
              </p>
              <button 
                onClick={() => setCurrentPage('contact')}
                className="inline-flex items-center text-[#7C3AED] font-bold uppercase tracking-wider text-sm hover:underline group"
              >
                Rejoindre notre centre <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* FAQ sur la page d'accueil */}
    <section className="bg-[#FBFAF7] py-20 sm:py-24" aria-labelledby="faq-accueil-title">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Questions fréquentes</span>
          <h2 id="faq-accueil-title" className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Tout savoir avant de rejoindre VOOMNET FORMATION</h2>
          <div className="w-20 h-px bg-[#C9A44C] mx-auto"></div>
        </div>
        <div className="space-y-3">
          {[
            {
              question: "Quelles sont les formations proposées ?",
              answer: "VOOMNET FORMATION propose des parcours certifiants en Hébergement, Restauration et Barman / Barmaid, Réception & Réservation, ainsi qu'en Anglais professionnel du tourisme et de l'hôtellerie."
            },
            {
              question: "Quels sont les prérequis pour s'inscrire ?",
              answer: "Les formations sont ouvertes aux personnes passionnées par l'hôtellerie et la restauration. Votre dossier comprend notamment une pièce d'identité, votre dernier niveau d'études, une photo et un CV."
            },
            {
              question: "Les formations sont-elles pratiques ?",
              answer: "Oui. Notre pédagogie associe ateliers pratiques, mises en situation professionnelles, apports théoriques et accompagnement personnalisé vers l'emploi."
            },
            {
              question: "Comment déposer ma candidature ?",
              answer: "Remplissez le formulaire de candidature en ligne avec votre pays, votre niveau d'études et la formation souhaitée. Notre équipe vous recontactera rapidement."
            }
          ].map((faq) => (
            <details key={faq.question} className="group bg-white border border-slate-200 rounded-xl shadow-sm open:border-[#7C3AED]/30 open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 sm:p-6 font-bold text-[#032b5f] text-base sm:text-lg [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">{faq.question}</span>
                <ChevronDown className="w-5 h-5 shrink-0 text-[#7C3AED] transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-5 pb-5 sm:px-6 sm:pb-6 text-gray-600 leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 text-center">
          <button onClick={() => setCurrentPage('contact')} className="inline-flex items-center gap-2 text-[#7C3AED] font-bold uppercase tracking-wider text-sm hover:underline">
            Besoin d'un accompagnement ? <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>

    {/* Chiffres Clés */}
    <div className="py-16 bg-[#032b5f] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">4</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Pôles d'expertise</div>
          </div>
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">2</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Certifications internationales</div>
          </div>
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">50+</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Hôtels Partenaires</div>
          </div>
          <div className="p-4">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">6</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Mois de stage garantis</div>
          </div>
        </div>
      </div>
    </div>

    {/* Modalités de paiement */}
    <div className="py-24 bg-[#FBFAF7]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Financement</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Modalités de paiement</h2>
          <div className="w-20 h-px bg-[#C9A44C] mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg leading-relaxed text-justify sm:text-center">
            Inscription de 99 000 FCFA, puis le montant restant de la formation est réglé en deux versements de 50 %.
          </p>
        </div>

        <ol className="grid sm:grid-cols-3 gap-6">
          {PAYMENT_STEPS.map((step) => (
            <li key={step.label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col items-center text-center gap-3">
              <div className="w-16 h-16 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center">
                <CreditCard className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#C9A44C]">{step.label}</div>
              <div className="text-3xl md:text-4xl font-black text-[#032b5f]">{step.value}</div>
              <div className="text-gray-600 text-sm leading-relaxed">{step.note}</div>
            </li>
          ))}
        </ol>

        <div className="mt-10 text-center">
          <button
            onClick={() => setCurrentPage('contact')}
            className="inline-flex items-center gap-2 bg-[#032b5f] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#C9A44C] hover:text-[#032b5f] transition-colors uppercase text-sm tracking-wider shadow-lg"
          >
            <Send className="w-4 h-4" /> Construire mon plan de financement
          </button>
        </div>
      </div>
    </div>

    {/* Talents & Recrutement */}
    <div className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Talents & Employabilité</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Des talents formés, des carrières lancées</h2>
          <div className="w-20 h-px bg-[#C9A44C] mx-auto"></div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="group relative rounded-3xl overflow-hidden shadow-xl h-[420px]">
            <img loading="lazy" decoding="async"
              src={talentsPresenceImg}
              alt="Nos talents diplômés présentés aux établissements partenaires"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <span className="inline-block bg-[#C9A44C] text-[#032b5f] px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3">Présence de nos talents</span>
              <h3 className="text-2xl font-extrabold text-white mb-2" style={{ fontFamily: "'Butler', serif" }}>Des équipes prêtes pour l'excellence</h3>
              <p className="text-gray-200 text-sm leading-relaxed max-w-md">
                Chaque promotion est présentée aux établissements partenaires, prête à intégrer des équipes exigeantes dès la sortie de formation.
              </p>
            </div>
          </div>

          <div className="group relative rounded-3xl overflow-hidden shadow-xl h-[420px]">
            <img loading="lazy" decoding="async"
              src={recruitmentEmployersImg}
              alt="Recrutement et mise en relation avec nos employeurs partenaires"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <span className="inline-block bg-[#C9A44C] text-[#032b5f] px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3">Recrutement & Employeurs</span>
              <h3 className="text-2xl font-extrabold text-white mb-2" style={{ fontFamily: "'Butler', serif" }}>Un réseau d'employeurs à votre écoute</h3>
              <p className="text-gray-200 text-sm leading-relaxed max-w-md">
                Nos partenariats avec des hôtels et restaurants de renom facilitent le placement de nos diplômés et accélèrent leur insertion professionnelle.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 text-center">
          <button
            onClick={() => setCurrentPage('contact')}
            className="inline-flex items-center gap-2 bg-[#032b5f] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#C9A44C] hover:text-[#032b5f] transition-colors uppercase text-sm tracking-wider shadow-lg"
          >
            Rejoindre notre réseau de talents <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    {/* Aperçu des 4 pôles */}
    <div className="bg-slate-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 flex flex-col items-center">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Nos formations</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6 text-center" style={{ fontFamily: "'Butler', serif" }}>Découvrez nos 4 pôles d'excellence</h2>
          <div className="w-20 h-px bg-[#C9A44C] mx-auto"></div>
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
          {FORMATIONS.map((pole) => (
            <div
              key={pole.id}
              onClick={() => setCurrentPage(`pole-${pole.id}`)}
              className="relative rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer group h-[400px] transform hover:-translate-y-1"
            >
              <img
                loading="eager"
                decoding="async"
                src={pole.image}
                alt={pole.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ objectPosition: pole.imagePosition }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/75 transition-colors"></div>

              <div className="absolute top-6 left-6 w-11 h-11 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white">
                {pole.icon}
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-xl font-bold text-white mb-2 text-balance" style={{ fontFamily: "'Butler', serif" }}>{pole.title}</h3>
                <p className="text-gray-200 text-sm leading-relaxed line-clamp-3">{pole.description}</p>
              </div>

              <div className="absolute top-6 right-6 w-11 h-11 rounded-full bg-[#C9A44C] flex items-center justify-center text-[#032b5f] shadow-lg group-hover:scale-110 group-hover:rotate-45 transition-transform duration-300">
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Section Confiance & Témoignages */}
    <div className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Témoignages</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Ce que disent nos diplômés</h2>
          <div className="w-20 h-px bg-[#C9A44C] mx-auto"></div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              quote: "VOOMNET FORMATION m'a donné bien plus qu'un diplôme. J'ai acquis des compétences concrètes et une vraie confiance en moi. Aujourd'hui, je suis en poste dans un hôtel 5 étoiles.",
              name: "Mariam Diallo",
              role: "Maître d'Hôtel",
              photo: testimonialMariamImg
            },
            {
              quote: "La qualité des formateurs et la dimension pratique des programmes m'ont permis de franchir un cap majeur dans ma carrière de réceptionniste.",
              name: "Kouamé Aka",
              role: "Réceptionniste",
              photo: testimonialKouameImg
            },
            {
              quote: "L'immersion en hôtellerie est une expérience unique. On apprend directement sur le terrain avec des professionnels exigeants. Je recommande à 100%.",
              name: "Awa Soro",
              role: "Directrice de Restaurant",
              photo: testimonialAwaImg
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-50 p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                <div className="flex text-[#C9A44C] mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 italic mb-6 leading-relaxed">"{item.quote}"</p>
              </div>
              <div className="border-t border-gray-200 pt-4 flex items-center gap-4">
                <img loading="lazy" decoding="async"
                  src={item.photo}
                  alt={item.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#C9A44C]/40 shrink-0"
                />
                <div>
                  <div className="font-bold text-[#032b5f]" style={{ fontFamily: "'Butler', serif" }}>{item.name}</div>
                  <div className="text-xs text-[#7C3AED] font-bold uppercase tracking-wider">{item.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  <FormateurCta setCurrentPage={setCurrentPage} />
  </div>
);

const FormateurCta = ({ setCurrentPage }) => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div className="rounded-3xl bg-[#032b5f] p-8 sm:p-10 flex flex-col md:flex-row items-center gap-6 justify-between text-center md:text-left shadow-xl">
      <div>
        <p className="text-[#C9A44C] text-xs font-bold uppercase tracking-widest mb-2">Rejoignez notre équipe</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Butler', serif" }}>Devenir formateur</h2>
        <p className="text-white/80 text-sm max-w-xl">Vous êtes un professionnel de l'hôtellerie, de la restauration ou des langues ? Partagez votre expertise avec nos apprenants.</p>
      </div>
      <button type="button" onClick={() => setCurrentPage('devenir-formateur')} className="shrink-0 bg-[#C9A44C] text-[#032b5f] px-7 py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-white transition-colors">
        Envoyer ma candidature
      </button>
    </div>
  </div>
);

const PageHeader = ({ image, imageAlt = '', eyebrow, title, description, children }) => (
  <div className="relative isolate overflow-hidden bg-[#032b5f] px-4 py-14 text-center text-white sm:py-16">
    <img
      src={image}
      alt={imageAlt}
      decoding="async"
      fetchPriority="high"
      className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
    />
    <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/25 to-black/45" aria-hidden="true" />
    <div className="mx-auto max-w-4xl">
      {eyebrow && <span className="mb-3 block text-sm font-bold uppercase tracking-widest text-[#C9A44C]">{eyebrow}</span>}
      <h1 className="mb-4 text-3xl font-extrabold sm:text-4xl md:text-5xl" style={{ fontFamily: "'Butler', serif" }}>{title}</h1>
      <div className="mx-auto mb-5 h-px w-20 bg-[#C9A44C]" />
      {description && <p className="mx-auto max-w-3xl text-base leading-relaxed text-gray-100 sm:text-lg">{description}</p>}
      {children}
    </div>
  </div>
);

const BOOKINGS_URL = 'https://bookings.cloud.microsoft/owa/calendar/VOOMNETFORMATION@voomnettechnology.ci/bookings/';

const RendezVous = () => {
  const [form, setForm] = useState({ nom: '', email: '', telephone: '', formation: '', date: '', heure: '', message: '' });
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  const [taken, setTaken] = useState([]);
  const [dateError, setDateError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const heures = rendezVousSlots();
  const today = new Date().toISOString().slice(0, 10);
  const nowHM = new Date().toISOString().slice(11, 16);
  const isPast = (h) => form.date === today && h <= nowHM;
  const loadTaken = (date) => getTakenSlots({ data: { date } }).then((r) => setTaken(r.taken)).catch(() => setTaken([]));
  const onDate = (e) => {
    const date = e.target.value;
    setTaken([]);
    if (date && isWeekend(date)) {
      setDateError('Les rendez-vous ne sont pas possibles le samedi ni le dimanche. Choisissez un jour du lundi au vendredi.');
      setForm((f) => ({ ...f, date: '', heure: '' }));
      return;
    }
    setDateError('');
    setForm((f) => ({ ...f, date, heure: '' }));
    if (date) loadTaken(date);
  };
  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'loading', msg: '' });
    try {
      const res = await createRendezVous({ data: form });
      if (res.ok) {
        setStatus({ state: 'ok', msg: res.booked
          ? 'Votre rendez-vous est enregistré. Une confirmation vous est envoyée par e-mail.'
          : 'Votre demande est bien reçue. Notre équipe vous contacte rapidement pour confirmer.' });
        setForm({ nom: '', email: '', telephone: '', formation: '', date: '', heure: '', message: '' });
        setTaken([]);
      } else setStatus({ state: 'error', msg: res.error });
    } catch {
      setStatus({ state: 'error', msg: 'Vérifiez les champs puis réessayez.' });
    }
  };
  const input = "w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#C9A44C] focus:ring-2 focus:ring-[#C9A44C]/30 outline-none bg-white";
  const label = "block text-sm font-semibold text-[#032b5f] mb-1.5";
  return (
    <div className="animate-fade-in bg-slate-50 pb-20">
      <PageHeader
        image={poleHebergementImg}
        imageAlt="Prise de rendez-vous Voomnet Formation"
        title="Prendre rendez-vous"
        description="Choisissez le jour et l'heure qui vous conviennent pour échanger avec notre équipe d'admissions."
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <form onSubmit={submit} className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-10 space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={label}>Nom et prénom *</label><input required minLength={2} maxLength={120} className={input} value={form.nom} onChange={set('nom')} /></div>
            <PhoneInput name="rdv_telephone" label="Téléphone / WhatsApp *" required onValueChange={(v) => setForm((f) => ({ ...f, telephone: v }))} />
          </div>
          <div><label className={label}>E-mail *</label><input required type="email" maxLength={255} className={input} value={form.email} onChange={set('email')} /></div>
          <div><label className={label}>Formation souhaitée</label>
            <select className={input} value={form.formation} onChange={set('formation')}>
              <option value="">— Choisir —</option>
              {ALL_METIERS.map(m => <option key={m.id} value={m.title}>{m.title}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={label}>Date * (lundi – vendredi)</label><input required type="date" min={today} className={input} value={form.date} onChange={onDate} />
              {dateError && <p className="mt-1.5 text-sm text-red-600">{dateError}</p>}
            </div>
            <div><label className={label}>Heure * (9 h – 16 h, 15 min)</label>
              <select required disabled={!form.date} className={`${input} disabled:bg-slate-100`} value={form.heure} onChange={set('heure')}>
                <option value="">{form.date ? '— Choisir —' : 'Choisissez d’abord une date'}</option>
                {heures.map(h => {
                  const off = taken.includes(h) || isPast(h);
                  return <option key={h} value={h} disabled={off} className={off ? 'text-slate-400' : ''}>{h}{taken.includes(h) ? ' — indisponible' : ''}</option>;
                })}
              </select>
            </div>
          </div>
          <div><label className={label}>Remarques ou questions</label><textarea rows={4} maxLength={1000} className={input} value={form.message} onChange={set('message')} /></div>
          {status.msg && (
            <p className={`p-4 rounded-xl text-sm font-medium ${status.state === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>{status.msg}</p>
          )}
          <button type="submit" disabled={status.state === 'loading'} className="w-full bg-[#032b5f] text-white px-6 py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#C9A44C] hover:text-[#032b5f] transition-colors disabled:opacity-60">
            {status.state === 'loading' ? 'Envoi en cours…' : 'Confirmer mon rendez-vous'}
          </button>
        </form>
      </div>
    </div>
  );
};

const DevenirFormateur = () => {
  const empty = { nom: '', telephone: '', email: '', pays: "Côte d'Ivoire", domaine: '', mode: '', experience: '', diplomes: '', disponibilite: '', lien_cv: '', portfolio_url: '', presentation: '', consentement: false, website: '', cv: null, portfolio: null };
  const [form, setForm] = useState(empty);
  const pickFile = (k) => (e) => {
    const file = e.target.files?.[0];
    if (!file) { setForm((f) => ({ ...f, [k]: null })); return; }
    if (file.size > MAX_FILE_BYTES) { e.target.value = ''; setStatus({ state: 'error', msg: 'Fichier trop lourd : 1,5 Mo maximum.' }); return; }
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, [k]: { name: file.name, type: file.type, base64: String(reader.result).split(',')[1] || '' } }));
    reader.readAsDataURL(file);
  };
  const [phoneKey, setPhoneKey] = useState(0);
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (form.lien_cv && !form.lien_cv.startsWith('https://')) { setStatus({ state: 'error', msg: 'Le lien CV ou LinkedIn doit commencer par https://' }); return; }
    if (form.portfolio_url && !form.portfolio_url.startsWith('https://')) { setStatus({ state: 'error', msg: 'Le lien portfolio doit commencer par https://' }); return; }
    if (!form.consentement) { setStatus({ state: 'error', msg: 'Veuillez accepter le traitement de vos données.' }); return; }
    setStatus({ state: 'loading', msg: '' });
    try {
      const res = await envoyerCandidatureFormateur({ data: { ...form, experience: form.experience === '' ? null : Number(form.experience) } });
      if (res.ok) {
        setStatus({ state: 'ok', msg: 'Merci ! Votre candidature est bien reçue. Notre équipe vous recontacte rapidement.' });
        setForm(empty); setPhoneKey((k) => k + 1); e.target.reset();
      } else setStatus({ state: 'error', msg: res.error });
    } catch {
      setStatus({ state: 'error', msg: 'Vérifiez les champs puis réessayez.' });
    }
  };
  const input = "w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#C9A44C] focus:ring-2 focus:ring-[#C9A44C]/30 outline-none bg-white";
  const label = "block text-sm font-semibold text-[#032b5f] mb-1.5";
  const atouts = [
    ['Transmettre votre savoir-faire', "Formez la nouvelle génération des métiers de l'hôtellerie et de la restauration."],
    ['Présentiel ou à distance', 'Intervenez à Abidjan ou en ligne, selon vos disponibilités.'],
    ['Un réseau en Afrique de l’Ouest', 'Rejoignez une équipe pédagogique présente dans 16 pays de la région.'],
  ];
  return (
    <div className="animate-fade-in bg-slate-50 pb-20">
      <PageHeader image={excellenceManagementImg} imageAlt="Formateur Voomnet Formation" title="Devenir formateur" description="Vous êtes un professionnel de l'hôtellerie, de la restauration ou des langues ? Partagez votre expertise avec nos apprenants." />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          {atouts.map(([t, d]) => (
            <div key={t} className="bg-white rounded-2xl border border-slate-200 p-5 border-t-4 border-t-[#C9A44C]">
              <h3 className="font-bold text-[#032b5f] mb-1">{t}</h3>
              <p className="text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-10 space-y-5 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-[#032b5f]" style={{ fontFamily: "'Butler', serif" }}>Votre candidature</h2>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.website} onChange={set('website')} />
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={label}>Nom et prénom *</label><input required minLength={2} maxLength={120} className={input} value={form.nom} onChange={set('nom')} /></div>
            <PhoneInput key={phoneKey} name="formateur_telephone" label="Téléphone / WhatsApp *" required onValueChange={(v) => setForm((f) => ({ ...f, telephone: v }))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={label}>E-mail *</label><input required type="email" maxLength={255} className={input} value={form.email} onChange={set('email')} /></div>
            <div><label className={label}>Pays de résidence *</label>
              <select required className={input} value={form.pays} onChange={set('pays')}>{FORMATEUR_PAYS.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={label}>Domaine d'enseignement *</label>
              <select required className={input} value={form.domaine} onChange={set('domaine')}><option value="">— Choisir —</option>{FORMATEUR_DOMAINES.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
            <div><label className={label}>Mode de formation *</label>
              <select required className={input} value={form.mode} onChange={set('mode')}><option value="">— Choisir —</option>{FORMATEUR_MODES.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={label}>Années d'expérience</label><input type="number" min={0} max={60} className={input} value={form.experience} onChange={set('experience')} /></div>
            <div><label className={label}>Lien CV ou LinkedIn</label><input type="url" maxLength={500} placeholder="https://" className={input} value={form.lien_cv} onChange={set('lien_cv')} /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={label}>CV (PDF ou Word)</label>
              <input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={pickFile('cv')} className={`${input} file:mr-3 file:rounded-lg file:border-0 file:bg-[#032b5f] file:px-3 file:py-1.5 file:text-white file:text-sm text-sm`} />
              <p className="text-xs text-slate-500 mt-1">Facultatif · 1,5 Mo maximum</p></div>
            <div><label className={label}>Portfolio (PDF, Word ou image)</label>
              <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png" onChange={pickFile('portfolio')} className={`${input} file:mr-3 file:rounded-lg file:border-0 file:bg-[#032b5f] file:px-3 file:py-1.5 file:text-white file:text-sm text-sm`} />
              <p className="text-xs text-slate-500 mt-1">Facultatif · 1,5 Mo maximum</p>
              <label className={label + " mt-3"}>Lien portfolio (Drive, site web…)</label>
              <input type="url" maxLength={500} placeholder="https://" className={input} value={form.portfolio_url} onChange={set('portfolio_url')} /></div>
          </div>
          <div><label className={label}>Diplômes et certifications</label><textarea rows={3} maxLength={1000} className={input} value={form.diplomes} onChange={set('diplomes')} /></div>
          <div><label className={label}>Disponibilités</label><input maxLength={300} className={input} value={form.disponibilite} onChange={set('disponibilite')} /></div>
          <div><label className={label}>Présentation</label><textarea rows={5} maxLength={1500} className={input} value={form.presentation} onChange={set('presentation')} /></div>
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input type="checkbox" required className="mt-1 w-4 h-4 accent-[#032b5f]" checked={form.consentement} onChange={set('consentement')} />
            <span>J'accepte que VOOMNET FORMATION traite mes données pour étudier ma candidature. *</span>
          </label>
          {status.msg && <p className={`p-4 rounded-xl text-sm font-medium ${status.state === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>{status.msg}</p>}
          <button type="submit" disabled={status.state === 'loading'} className="w-full bg-[#032b5f] text-white px-6 py-4 rounded-xl font-bold uppercase text-sm tracking-wider hover:bg-[#C9A44C] hover:text-[#032b5f] transition-colors disabled:opacity-60">
            {status.state === 'loading' ? 'Envoi en cours…' : 'Envoyer ma candidature'}
          </button>
        </form>
      </div>
    </div>
  );
};

const Formations = ({ setCurrentPage }) => (
  <div className="animate-fade-in bg-slate-50 pb-20">
    <PageHeader
      image={poleHebergementImg}
      imageAlt="Formation professionnelle aux métiers de l'hôtellerie"
      title="Découvrez nos 4 pôles d'excellence"
      description="Choisissez votre voie parmi nos 4 pôles spécialisés pour bâtir une carrière d'exception."
    />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
        {FORMATIONS.map(pole => (
          <div
            key={pole.id}
            onClick={() => setCurrentPage(`pole-${pole.id}`)}
            className="relative rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all cursor-pointer group h-[420px]"
          >
            <img loading="lazy" decoding="async" src={pole.image} alt={pole.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/75 transition-colors"></div>

            <div className="absolute top-6 left-6 w-11 h-11 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white">
              {pole.icon}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-8 pr-20">
              <h3 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "'Butler', serif" }}>{pole.title}</h3>
              <p className="text-gray-200 text-sm leading-relaxed line-clamp-3">{pole.description}</p>
            </div>

            <div className="absolute bottom-6 right-6 w-12 h-12 rounded-full bg-[#C9A44C] flex items-center justify-center text-[#032b5f] shadow-lg group-hover:scale-110 group-hover:rotate-45 transition-transform duration-300">
              <ChevronRight className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>
    </div>

    <RelatedLinks
      title="Accédez directement à nos pages"
      setCurrentPage={setCurrentPage}
      links={[...FORMATIONS.map((p) => ({ page: `pole-${p.id}`, label: p.title, desc: p.description })), ...CORE_LINKS.filter((l) => l.page !== 'formations')]}
    />
  </div>
);

const renderMetierCard = (metier, setCurrentPage) => (
  <button
    key={metier.id}
    onClick={() => setCurrentPage(metier.category === 'langues-communication' ? 'metier-anglais-tourisme-hotellerie' : `metier-${metier.id}`)}
    className="group relative text-left rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all flex flex-col h-[380px] min-h-[380px] w-full"
  >
    <img
      src={metier.image}
      alt={metier.title}
      loading="lazy"
      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/75 transition-colors"></div>

    <span className="absolute top-4 left-4 z-10 bg-[#C9A44C] px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#032b5f]">
      {getMetierPriceLabel(metier)}
    </span>

    <div className="absolute bottom-0 left-0 right-0 p-6 pr-16">
      <h3 className="text-lg font-extrabold text-white mb-2" style={{ fontFamily: "'Butler', serif" }}>
        {metier.title}
      </h3>
      <p className="text-sm text-gray-200 leading-relaxed line-clamp-2">
        {metier.shortDesc}
      </p>
    </div>

    <div className="absolute bottom-5 right-5 w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#032b5f] shadow-lg group-hover:scale-110 group-hover:rotate-45 transition-transform duration-300">
      <ChevronRight className="w-4 h-4" />
    </div>
  </button>
);

const MetiersPage = ({ setCurrentPage }) => {
  return (
    <div className="animate-fade-in bg-[#FBFAF7] pb-20">
      <PageHeader
        image={excellenceManagementImg}
        imageAlt="Professionnels des métiers de l'hôtellerie et de la restauration"
        eyebrow="Formations par métier"
        title="Trouvez la formation qui correspond à votre ambition"
        description="De la direction d'hôtel aux postes d'agent de maîtrise, choisissez votre univers pour découvrir les fiches métiers complètes avec programme, tarif et débouchés."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Object.entries(METIER_CATEGORIES).map(([key, info]) => (
            <button
              key={key}
              onClick={() => setCurrentPage(info.page)}
              className="group text-left bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl border border-gray-100 hover:border-[#7C3AED] transition-all p-10 flex flex-col"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6"
                style={{ backgroundColor: `${info.accent}1A`, color: info.accent }}
              >
                {key === 'manager' ? <Award className="w-6 h-6" /> : key === 'langues-communication' ? <Globe2 className="w-6 h-6" /> : <Users className="w-6 h-6" />}
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#032b5f] mb-3 group-hover:text-[#7C3AED] transition-colors" style={{ fontFamily: "'Butler', serif" }}>
                {info.title}
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6 flex-grow">{info.description}</p>
              <span className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#032b5f] gap-1 group-hover:translate-x-1 transition-transform">
                {info.list.length} métiers <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-[#032b5f] rounded-3xl p-8 md:p-14 text-center text-white relative overflow-hidden mt-16">
          <div className="relative z-10">
            <h3 className="text-2xl md:text-4xl font-extrabold mb-4" style={{ fontFamily: "'Butler', serif" }}>Vous ne savez pas quel métier choisir ?</h3>
            <p className="text-gray-300 max-w-2xl mx-auto mb-8">
              Notre équipe d'admissions vous aide à identifier la formation la plus adaptée à votre profil et à vos objectifs professionnels.
            </p>
            <button
              onClick={() => setCurrentPage('rendez-vous')}
              className="inline-flex items-center gap-2 bg-[#C9A44C] text-[#032b5f] px-8 py-4 rounded-xl font-bold hover:bg-white transition-colors uppercase text-sm tracking-wider shadow-xl"
            >
              <Send className="w-4 h-4" /> Prendre rendez-vous
            </button>
          </div>
        </div>
      </div>

      <RelatedLinks
        title="Poursuivre votre visite"
        setCurrentPage={setCurrentPage}
        links={CORE_LINKS.filter((l) => l.page !== 'metiers')}
      />
    </div>
  );
};

const MetierCategoryPage = ({ category, setCurrentPage }) => {
  const info = METIER_CATEGORIES[category];
  if (!info) return null;
  const otherCategories = Object.entries(METIER_CATEGORIES).filter(([key]) => key !== category);

  return (
    <div className="animate-fade-in bg-[#FBFAF7] pb-20">
      <PageHeader
        image={category === 'manager' ? directeurHotelImg : category === 'langues-communication' ? roleAnglaisTourismeImg : roleValetFemmeChambreImg}
        imageAlt={info.title}
        eyebrow="Formations par métier"
        title={info.title}
        description={info.description}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <button
          onClick={() => setCurrentPage('metiers')}
          className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#032b5f] hover:text-[#7C3AED] transition-colors mb-10"
        >
          <ArrowLeft className="w-4 h-4" /> Tous les métiers
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {info.list.map((metier) => renderMetierCard(metier, setCurrentPage))}
        </div>

        {/* CTA */}
        <div className="bg-[#032b5f] rounded-3xl p-8 md:p-14 text-center text-white relative overflow-hidden mt-16">
          <div className="relative z-10">
            <h3 className="text-2xl md:text-4xl font-extrabold mb-4" style={{ fontFamily: "'Butler', serif" }}>Vous ne savez pas quel métier choisir ?</h3>
            <p className="text-gray-300 max-w-2xl mx-auto mb-8">
              Notre équipe d'admissions vous aide à identifier la formation la plus adaptée à votre profil et à vos objectifs professionnels.
            </p>
            <button
              onClick={() => setCurrentPage('rendez-vous')}
              className="inline-flex items-center gap-2 bg-[#C9A44C] text-[#032b5f] px-8 py-4 rounded-xl font-bold hover:bg-white transition-colors uppercase text-sm tracking-wider shadow-xl"
            >
              <Send className="w-4 h-4" /> Prendre rendez-vous
            </button>
          </div>
        </div>
      </div>

      <RelatedLinks
        title="Poursuivre votre visite"
        setCurrentPage={setCurrentPage}
        links={[
          ...otherCategories.map(([, categoryInfo]) => ({ page: categoryInfo.page, label: categoryInfo.title, desc: categoryInfo.description })),
          ...CORE_LINKS.filter((l) => l.page !== 'metiers'),
        ]}
      />
    </div>
  );
};

const RelatedLinks = ({ title = 'À découvrir également', links, setCurrentPage }) => (
  <nav aria-label="Maillage interne" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
      <h2 className="text-xl md:text-2xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>
        {title}
      </h2>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {links.map((link) => (
          <li key={link.page + link.label}>
            <button
              onClick={() => setCurrentPage(link.page)}
              className="w-full text-left flex items-start gap-3 rounded-xl border border-slate-200 px-4 py-3 hover:border-[#7C3AED] hover:bg-violet-50 transition-colors group"
            >
              <ChevronRight className="w-5 h-5 text-[#7C3AED] shrink-0 mt-0.5 group-hover:translate-x-1 transition-transform" />
              <span>
                <span className="block font-bold text-[#032b5f] text-sm">{link.label}</span>
                {link.desc && <span className="block text-xs text-gray-500 mt-1 leading-relaxed">{link.desc}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  </nav>
);

const otherPolesLinks = (currentPoleId) =>
  FORMATIONS.filter((p) => p.id !== currentPoleId).map((p) => ({
    page: `pole-${p.id}`,
    label: p.title,
    desc: p.description,
  }));

const CORE_LINKS = [
  { page: 'formations', label: 'Toutes nos formations', desc: 'Nos pôles d\'excellence et leurs métiers.' },
  { page: 'tarifs', label: 'Coût de la formation', desc: 'Le coût de chaque formation, métier par métier.' },
  { page: 'about', label: 'À propos de VOOMNET FORMATION', desc: 'Notre vision, notre mission et nos valeurs.' },
  { page: 'faq', label: 'Questions fréquentes', desc: 'Admissions, durée, certification et insertion.' },
  { page: 'contact', label: 'Contact & Inscription', desc: 'Déposez votre dossier de candidature en ligne.' },
];

/* Tarifs par métier (FCFA) */
const formatFcfa = (n) =>
  typeof n === 'number' && Number.isFinite(n)
    ? `${n.toLocaleString('fr-FR').replace(/\u202f|\s/g, ' ')} FCFA`
    : 'Sur demande';

const PAYMENT_STEPS = [
  { label: "Frais d'inscription", value: '99 000 FCFA', note: "À régler lors du dépôt du dossier d'inscription." },
  { label: '1er versement', value: '50 %', note: 'Du montant restant de la formation, au démarrage des cours.' },
  { label: '2e versement', value: '50 %', note: 'Du montant restant, à régler avant le début du stage.' },
];

const PaymentTerms = ({ compact = false, headingId = 'modalites-paiement' }) => (
  <section aria-labelledby={headingId} className="bg-[#032b5f] text-white rounded-2xl shadow-lg overflow-hidden">
    <div className={compact ? 'p-8' : 'p-8 md:p-10'}>
      <div className="flex items-center gap-3 mb-6">
        <CreditCard className="w-6 h-6 text-[#C9A44C]" aria-hidden="true" />
        <h2 id={headingId} className="text-xl md:text-2xl font-extrabold uppercase tracking-wide" style={{ fontFamily: "'Butler', serif" }}>
          Modalités de paiement
        </h2>
      </div>
      <ol className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
        {PAYMENT_STEPS.map((step) => (
          <li key={step.label} className="flex flex-col gap-1 rounded-xl border border-white/15 bg-white/5 p-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C9A44C]">{step.label}</span>
            <span className="text-3xl font-black">{step.value}</span>
            <span className="text-sm text-gray-200 leading-relaxed">{step.note}</span>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

const Tarifs = ({ setCurrentPage }) => {
  // Chaque formation de "Métiers" (management, agents de maîtrise et langues)
  // apparaît une seule fois, avec son propre tarif — aucun doublon possible car ALL_METIERS
  // ne contient chaque identifiant de métier qu'une seule fois.
  const catalogueItems = [...MANAGER_METIERS, ...AGENT_MAITRISE_METIERS, ANGLAIS_PARCOURS];
  const items = catalogueItems
    .map((m) => ({
      pole: { id: m.category, title: metierCategoryLabel(m.category) },
      role: m,
      price: m.price,
      sortPrice: m.price ?? m.minPrice ?? Infinity,
    }))
    .sort((a, b) => a.sortPrice - b.sortPrice);

  return (
    <div className="bg-[#FBFAF7]">
      <PageHeader
        image={standardsMondiauxImg}
        imageAlt="Standards professionnels des formations VOOMNET"
        eyebrow="Investir dans votre avenir"
        title="Coût de la formation"
        description="Cliquez sur une formation pour découvrir son programme complet et déposer votre candidature."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col gap-12">
        <PaymentTerms />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map(({ pole, role, price }) => (
            <button
              key={role.id}
              onClick={() => setCurrentPage(role.category === 'langues-communication' ? 'metier-anglais-tourisme-hotellerie' : `metier-${role.id}`)}
              className="group text-left bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl border border-slate-200 hover:border-[#7C3AED] transition-all flex flex-col"
            >
              <div className="h-56 overflow-hidden relative bg-slate-100">
                <img src={role.image} alt={role.title} loading="lazy" decoding="async" style={{ objectPosition: role.imagePosition || 'center 12%' }} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
                <span className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#032b5f]">
                  {pole.title}
                </span>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <h2 className="text-xl font-extrabold text-[#032b5f] mb-2" style={{ fontFamily: "'Butler', serif" }}>{role.title}</h2>
                <p className="text-sm text-gray-600 leading-relaxed mb-5 flex-grow">{role.shortDesc || role.description}</p>
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                 <span className="text-2xl font-black text-[#7C3AED]">{role.priceLabel || formatFcfa(price)}</span>
                  <span className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#032b5f] group-hover:translate-x-1 transition-transform">
                    Voir la page <ChevronRight className="w-4 h-4 ml-1" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <RelatedLinks
        title="Poursuivre votre visite"
        setCurrentPage={setCurrentPage}
        links={CORE_LINKS.filter((l) => l.page !== 'tarifs')}
      />
    </div>
  );
};


const PolePage = ({ pole, setCurrentPage }) => (
  <div className="animate-fade-in bg-slate-50 pb-20">
    <div className="relative isolate overflow-hidden bg-[#032b5f] px-4 py-12 text-white sm:py-14">
      <img src={pole.image} alt={pole.title} decoding="async" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/40 to-black/15" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <button 
          onClick={() => setCurrentPage('formations')}
          className="inline-flex items-center text-white hover:text-[#C9A44C] transition-colors mb-6 text-sm font-bold uppercase tracking-wider bg-black/30 px-4 py-2 rounded-full backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Retour aux pôles
        </button>
        <h1 className="text-4xl md:text-6xl font-extrabold mb-4" style={{ fontFamily: "'Butler', serif" }}>{pole.title}</h1>
        <p className="text-lg md:text-xl text-gray-200 max-w-3xl leading-relaxed mb-6">{pole.description}</p>

        <div className="flex flex-wrap gap-3 mb-8">
          <span className="inline-flex items-center bg-white/10 border border-white/15 rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-md">
            <GraduationCap className="w-4 h-4 mr-2 text-[#C9A44C]" />
            {pole.roles.length} formation{pole.roles.length > 1 ? 's' : ''} professionnelle{pole.roles.length > 1 ? 's' : ''}
          </span>
          <span className="inline-flex items-center bg-white/10 border border-white/15 rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-md">
            <Award className="w-4 h-4 mr-2 text-[#C9A44C]" />
            Double certification Côte d'Ivoire &amp; Australie
          </span>
          <span className="inline-flex items-center bg-white/10 border border-white/15 rounded-full px-4 py-2 text-sm font-semibold backdrop-blur-md">
            <Users className="w-4 h-4 mr-2 text-[#C9A44C]" />
            Stage garanti en entreprise
          </span>
        </div>

        {pole.roles.length > 1 && (
        <div className="max-w-3xl bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <h2 className="text-[#C9A44C] font-bold uppercase tracking-widest text-xs mb-4">Les métiers de ce pôle</h2>
          <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1">
            {pole.roles.map((m) => (
              <li key={m.id}>
                <button
                  onClick={() => setCurrentPage(m.category === 'langues-communication' ? 'metier-anglais-tourisme-hotellerie' : `metier-${m.id}`)}
                  className="flex w-full flex-col items-start gap-1 text-left text-sm text-gray-100 hover:text-[#C9A44C] transition-colors py-2 border-b border-white/5 last:border-0 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between min-[480px]:gap-3"
                >
                  <span className="flex items-center min-w-0">
                    <ChevronRight className="w-4 h-4 mr-2 shrink-0 text-[#C9A44C]" />
                    <span>{m.title}</span>
                  </span>
                   {(typeof m.price === 'number' || m.priceLabel) && (
                     <span className="pl-6 font-bold text-[#C9A44C] whitespace-nowrap min-[480px]:pl-0">{getMetierPriceLabel(m)}</span>
                   )}
                </button>
              </li>
            ))}
          </ul>
        </div>
        )}
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h2 className="text-2xl md:text-4xl font-extrabold text-[#032b5f] mb-8" style={{ fontFamily: "'Butler', serif" }}>
        Formations & Métiers
      </h2>
      
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8 auto-rows-fr items-stretch justify-items-stretch">
          {pole.roles.map((metier) => (
            <div
              key={metier.id}
              onClick={() => setCurrentPage(metier.category === 'langues-communication' ? 'metier-anglais-tourisme-hotellerie' : `metier-${metier.id}`)}
              className="group relative rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all cursor-pointer h-[380px] min-h-[380px]"
          >
            <img loading="lazy" decoding="async" src={metier.image} alt={metier.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/75 transition-colors"></div>

            <div className="absolute bottom-0 left-0 right-0 p-7 pr-16">
              <h3 className="text-lg font-extrabold text-white mb-2" style={{ fontFamily: "'Butler', serif" }}>{metier.title}</h3>
              <p className="text-sm text-gray-200 leading-relaxed line-clamp-2">{metier.shortDesc}</p>
            </div>

            <div className="absolute bottom-5 right-5 w-10 h-10 rounded-full bg-[#C9A44C] flex items-center justify-center text-[#032b5f] shadow-lg group-hover:scale-110 group-hover:rotate-45 transition-transform duration-300">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </div>

    <RelatedLinks
      title="Explorer les autres pôles et pages"
      setCurrentPage={setCurrentPage}
      links={[...otherPolesLinks(pole.id), ...CORE_LINKS.filter((l) => l.page !== 'formations')]}
    />
  </div>
);

const AnglaisParcoursPage = ({ pole, setCurrentPage }) => {
  const totalModules = LANGUES_METIERS.reduce((total, niveau) => total + niveau.sections.length, 0);

  return (
    <div className="animate-fade-in bg-slate-50 pb-20">
      <div className="relative isolate overflow-hidden bg-[#032b5f] text-white">
        <img src={roleAnglaisTourismeImg} alt="Formation d’anglais du tourisme et de l’hôtellerie" decoding="async" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/40 to-black/15" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <button onClick={() => setCurrentPage(pole.page || `pole-${pole.id}`)} className="mb-6 inline-flex items-center rounded-full bg-black/30 px-4 py-2 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-md transition-colors hover:text-[#C9A44C]">
            <ArrowLeft className="mr-2 h-4 w-4" /> Retour au {pole.title}
          </button>
          <div className="max-w-3xl">
            <span className="mb-4 inline-block rounded-md bg-[#C9A44C] px-3 py-1 text-xs font-bold uppercase tracking-widest text-slate-900">Parcours en 3 niveaux</span>
            <h1 className="mb-6 text-3xl font-extrabold leading-tight sm:text-4xl md:text-6xl" style={{ fontFamily: "'Butler', serif" }}>Anglais du tourisme et de l’hôtellerie</h1>
            <p className="mb-8 text-lg leading-relaxed text-gray-200 md:text-xl">Un parcours progressif réunissant les niveaux débutant, intermédiaire et professionnel sur une même page.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-md"><div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#C9A44C]">Niveaux</div><div className="text-sm font-extrabold">3 étapes</div></div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-md"><div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#C9A44C]">Programme</div><div className="text-sm font-extrabold">{totalModules} modules</div></div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-md"><div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#C9A44C]">Tarifs</div><div className="text-sm font-extrabold">Dès 199 000 FCFA</div></div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-md"><div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#C9A44C]">Pôle</div><div className="text-sm font-extrabold">Langues &amp; Communication</div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <span className="font-bold uppercase tracking-widest text-[#7C3AED]">Votre progression</span>
          <h2 className="mt-3 text-3xl font-extrabold text-[#032b5f] md:text-4xl" style={{ fontFamily: "'Butler', serif" }}>Les trois formations réunies</h2>
          <p className="mt-4 text-lg leading-relaxed text-gray-600">Commencez au niveau adapté à vos acquis, puis progressez jusqu’à la maîtrise de l’anglais professionnel appliqué au tourisme et à l’hôtellerie.</p>
        </div>

        <div className="space-y-8">
          {LANGUES_METIERS.map((niveau, index) => (
            <section key={niveau.id} id={niveau.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="grid lg:grid-cols-[240px_1fr]">
                <div className="flex flex-col justify-between bg-[#032b5f] p-7 text-white">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#C9A44C]">Niveau {index + 1}</span>
                    <div className="mt-4 text-3xl font-black text-[#C9A44C]">{formatFcfa(niveau.price)}</div>
                  </div>
                  <button onClick={() => setCurrentPage('contact')} className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#6b21a8]">Choisir ce niveau <ChevronRight className="ml-2 h-4 w-4" /></button>
                </div>
                <div className="p-7 md:p-10">
                  <h3 className="text-2xl font-extrabold text-[#032b5f] md:text-3xl" style={{ fontFamily: "'Butler', serif" }}>{niveau.title}</h3>
                  <p className="mt-4 text-base leading-relaxed text-gray-700 md:text-lg">{niveau.longDesc}</p>
                  <div className="mt-8 grid gap-8 md:grid-cols-2">
                    <div>
                      <h4 className="mb-4 flex items-center text-lg font-bold text-[#032b5f]"><GraduationCap className="mr-2 h-5 w-5 text-[#7C3AED]" />Programme</h4>
                      <ul className="space-y-3">
                        {niveau.sections.map((module) => <li key={module} className="flex items-start text-sm leading-relaxed text-gray-700"><CheckCircle2 className="mr-2 mt-0.5 h-4 w-4 shrink-0 text-[#C9A44C]" />{module}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4 className="mb-4 flex items-center text-lg font-bold text-[#032b5f]"><Award className="mr-2 h-5 w-5 text-[#7C3AED]" />Après ce niveau</h4>
                      <ul className="space-y-3">
                        {niveau.debouches.map((debouche) => <li key={debouche} className="flex items-start text-sm leading-relaxed text-gray-700"><ChevronRight className="mr-2 mt-0.5 h-4 w-4 shrink-0 text-[#C9A44C]" />{debouche}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      <RelatedLinks title="Poursuivre votre parcours" setCurrentPage={setCurrentPage} links={[{ page: pole.page || `pole-${pole.id}`, label: `Toutes les formations du ${pole.title}`, desc: 'Retour à la présentation du p��le.' }, { page: 'tarifs', label: 'Coût de la formation', desc: 'Consultez tous les tarifs.' }, { page: 'contact', label: 'Contact & Inscription', desc: 'Choisissez votre niveau dans le formulaire.' }]} />
    </div>
  );
};

const MetierPage = ({ metier, pole, setCurrentPage }) => (
  <div className="animate-fade-in bg-slate-50 pb-20">
    <div className="relative isolate overflow-hidden bg-[#032b5f] text-white">
      <img src={metier.image} alt={metier.title} decoding="async" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/40 to-black/15" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-14">
        <button 
          onClick={() => setCurrentPage(pole.page || `pole-${pole.id}`)}
          className="inline-flex items-center text-white hover:text-[#C9A44C] transition-colors mb-6 text-sm font-bold uppercase tracking-wider bg-black/30 px-4 py-2 rounded-full backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Retour au {pole.title}
        </button>
        
        <div className="max-w-2xl">
          <span className="bg-[#C9A44C] text-slate-900 font-bold px-3 py-1 rounded-md text-xs uppercase tracking-widest mb-4 inline-block">
            Formation Professionnelle
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold mb-6 leading-tight" style={{ fontFamily: "'Butler', serif" }}>{metier.title}</h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
            {metier.shortDesc}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 max-w-2xl">
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 backdrop-blur-md">
              <div className="text-[10px] uppercase tracking-widest text-[#C9A44C] font-bold mb-1">Coût</div>
              <div className="font-extrabold text-sm leading-snug">{typeof metier.price === 'number' ? formatFcfa(metier.price) : 'Sur demande'}</div>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 backdrop-blur-md">
              <div className="text-[10px] uppercase tracking-widest text-[#C9A44C] font-bold mb-1">Pôle</div>
              <div className="font-extrabold text-sm leading-snug">{pole.title.replace('Pôle ', '')}</div>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 backdrop-blur-md">
              <div className="text-[10px] uppercase tracking-widest text-[#C9A44C] font-bold mb-1">Programme</div>
              <div className="font-extrabold text-sm leading-snug">{metier.sections ? metier.sections.length : 0} modules</div>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 backdrop-blur-md">
              <div className="text-[10px] uppercase tracking-widest text-[#C9A44C] font-bold mb-1">Certification</div>
              <div className="font-extrabold text-sm leading-snug">CI &amp; Internationale</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setCurrentPage('contact')}
              className="bg-[#7C3AED] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#6b21a8] transition-colors uppercase text-sm tracking-wider flex items-center shadow-xl"
            >
              Postuler pour cette formation
              <ChevronRight className="ml-2 w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentPage('tarifs')}
              className="border-2 border-[#C9A44C] text-[#C9A44C] px-8 py-4 rounded-xl font-bold hover:bg-[#C9A44C] hover:text-[#032b5f] transition-colors uppercase text-sm tracking-wider flex items-center"
            >
              <CreditCard className="mr-2 w-5 h-5" />
              Voir le coût de la formation
            </button>
          </div>
        </div>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-6 flex items-center font-serif">
              <BookOpen className="w-7 h-7 text-[#7C3AED] mr-3" />
              Le Métier : bien plus qu'un poste
            </h2>
            <div className="mb-6">
              <div className="group mb-8 w-full overflow-hidden rounded-2xl aspect-[16/10]">
                <img loading="lazy" decoding="async"
                  src={metier.image}
                  alt={metier.title}
                  className="h-full w-full object-cover object-[center_25%] transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <p className="text-gray-700 text-lg leading-relaxed text-justify">
                {metier.longDesc}
              </p>
            </div>
            {ROLE_DETAILS[metier.id] && (
              <div className="mb-6 bg-violet-50 p-6 rounded-xl border border-violet-100">
                <h4 className="font-bold text-[#032b5f] mb-3 text-lg font-serif">Le Rôle</h4>
                <p className="text-gray-700 leading-relaxed text-justify mb-6">{ROLE_DETAILS[metier.id].role}</p>
                <h4 className="font-bold text-[#032b5f] mb-4 text-lg font-serif">Ce que vous ferez concrètement chaque jour</h4>
                <ul className="space-y-3">
                  {ROLE_DETAILS[metier.id].fonctions.map((fonction, i) => (
                    <li key={i} className="flex items-start bg-white p-4 rounded-xl shadow-sm border border-violet-100">
                      <ChevronRight className="w-5 h-5 text-[#7C3AED] mr-3 shrink-0 mt-0.5" />
                      <span className="text-gray-700 font-medium text-justify">{fonction}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-gray-700 text-lg leading-relaxed text-justify">
              En intégrant cette formation spécialisée chez VOOMNET FORMATION, vous serez plongé(e) dans les standards réels de l'hôtellerie de luxe, avec un objectif clair : être immédiatement opérationnel(le) dès la sortie de la formation.
            </p>
          </section>

          {metier.sections && metier.sections.length > 0 && (
            <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-6 flex items-center font-serif">
                <GraduationCap className="w-7 h-7 text-[#7C3AED] mr-3" />
                Le programme de la formation
              </h2>
              <ul className="grid sm:grid-cols-2 gap-4">
                {metier.sections.map((module, i) => (
                  <li key={i} className="flex items-start bg-slate-50 p-4 rounded-xl border border-gray-100">
                    <CheckCircle2 className="w-5 h-5 text-[#C9A44C] mr-3 shrink-0 mt-0.5" />
                    <span className="text-gray-700 font-medium text-justify">{module}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {metier.debouches && metier.debouches.length > 0 && (
            <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-6 flex items-center font-serif">
                <Award className="w-7 h-7 text-[#7C3AED] mr-3" />
                Les débouchés professionnels
              </h2>
              <ul className="space-y-3">
                {metier.debouches.map((debouche, i) => (
                  <li key={i} className="flex items-start bg-violet-50 p-4 rounded-xl border border-violet-100">
                    <ChevronRight className="w-5 h-5 text-[#7C3AED] mr-3 shrink-0 mt-0.5" />
                    <span className="text-gray-700 font-medium text-justify">{debouche}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {METIER_EXTRA[metier.id] && (
            <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-6 flex items-center font-serif">
                <GraduationCap className="w-7 h-7 text-[#7C3AED] mr-3" />
                Les compétences que vous allez développer
              </h2>
              <ul className="grid sm:grid-cols-2 gap-4">
                {METIER_EXTRA[metier.id].competences.map((competence, i) => (
                  <li key={i} className="flex items-start bg-slate-50 p-4 rounded-xl border border-gray-100">
                    <Sparkles className="w-5 h-5 text-[#C9A44C] mr-3 shrink-0 mt-0.5" />
                    <span className="text-gray-700 font-medium text-justify">{competence}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="bg-[#032b5f] text-white p-8 md:p-10 rounded-2xl shadow-xl relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center" style={{ fontFamily: "'Butler', serif" }}>
              <Award className="w-7 h-7 text-[#C9A44C] mr-3" />
              Les avantages de cette formation
            </h2>
            <ul className="space-y-4">
              {[
                "Stage de 6 mois garanti dans un établissement partenaire",
                "Double certification reconnue sur le plan international",
                "Formateurs professionnels issus des plus grands établissements",
                "Accompagnement personnalisé pour l'insertion professionnelle"
              ].map((avantage, idx) => (
                <li key={idx} className="flex items-start">
                  <CheckCircle2 className="w-6 h-6 text-[#C9A44C] mr-3 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-100 text-lg text-justify">{avantage}</span>
                </li>
              ))}
            </ul>
          </section>

          {METIER_EXTRA[metier.id] && (
            <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-6 flex items-center font-serif">
                <Users className="w-7 h-7 text-[#7C3AED] mr-3" />
                À qui s'adresse cette formation ?
              </h2>
              <p className="text-gray-700 text-lg leading-relaxed text-justify">
                {METIER_EXTRA[metier.id].publicVise}
              </p>
            </section>
          )}

          {METIER_EXTRA[metier.id] && (
            <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-6 flex items-center font-serif">
                <Globe2 className="w-7 h-7 text-[#7C3AED] mr-3" />
                Vos perspectives après la formation
              </h2>
              <ul className="space-y-3">
                {METIER_EXTRA[metier.id].perspectives.map((perspective, i) => (
                  <li key={i} className="flex items-start">
                    <ChevronRight className="w-5 h-5 text-[#C9A44C] mr-3 shrink-0 mt-0.5" />
                    <span className="text-gray-700 text-lg text-justify">{perspective}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 sticky top-28">
            <h3 className="text-lg font-bold text-[#032b5f] mb-6 uppercase tracking-wider border-b pb-4" style={{ fontFamily: "'Butler', serif" }}>
              Informations Pratiques
            </h3>
            
            <div className="space-y-6">
              {metier.price && (
                <div className="flex items-start">
                  <CreditCard className="w-6 h-6 text-[#7C3AED] mr-4 flex-shrink-0 mt-1" />
                  <div>
                    <div className="text-sm font-bold text-[#032b5f]">Tarif de la formation</div>
                    <div className="text-[#7C3AED] font-black text-lg">{formatFcfa(metier.price)}</div>
                  </div>
                </div>
              )}

              <div className="flex items-start">
                <Clock className="w-6 h-6 text-[#7C3AED] mr-4 flex-shrink-0 mt-1" />
                <div>
                  <div className="text-sm font-bold text-[#032b5f]">Durée estimée</div>
                  <div className="text-gray-600 text-sm">Théorie + 6 mois de stage pratique</div>
                </div>
              </div>
              
              <div className="flex items-start">
                <Users className="w-6 h-6 text-[#7C3AED] mr-4 flex-shrink-0 mt-1" />
                <div>
                  <div className="text-sm font-bold text-[#032b5f]">Public cible</div>
                  <div className="text-gray-600 text-sm">Étudiants, Professionnels, Demandeurs d'emploi</div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="text-sm font-bold text-[#032b5f] mb-3">Modalités de paiement</div>
              <ul className="flex flex-col gap-2 text-sm text-gray-600">
                <li><span className="font-bold text-[#032b5f]">Inscription :</span> 99 000 FCFA</li>
                <li><span className="font-bold text-[#7C3AED]">50 %</span> du montant restant au démarrage des cours</li>
                <li><span className="font-bold text-[#7C3AED]">50 %</span> du montant restant avant le stage</li>
              </ul>
            </div>

            <button 
              onClick={() => setCurrentPage('contact')}
              className="w-full mt-8 bg-[#032b5f] text-white py-4 rounded-xl font-bold hover:bg-[#021d42] transition-colors uppercase tracking-wider text-sm shadow-md"
            >
              Demander la brochure
            </button>
          </div>
        </div>
      </div>
    </div>

    <RelatedLinks
      title="Poursuivre votre parcours"
      setCurrentPage={setCurrentPage}
      links={[
        { page: pole.page || `pole-${pole.id}`, label: `Tous les métiers du ${pole.title}`, desc: 'Retour à la présentation de ce pôle.' },
        ...pole.roles.filter((role) => role.id !== metier.id).map((role) => ({ page: `metier-${role.id}`, label: role.title, desc: role.shortDesc })),
        ...CORE_LINKS.filter((l) => l.page !== 'formations'),
      ]}
    />
  </div>
);

const About = ({ setCurrentPage }) => (
  <div className="animate-fade-in bg-white pb-20">
    <PageHeader
      image={aboutVoomnetImg}
      imageAlt="Équipe et environnement de VOOMNET FORMATION"
      title="À Propos de VOOMNET FORMATION"
      description="L'excellence éducative au service de votre avenir dans l'hôtellerie de luxe."
    />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Notre Vision & Mission</h2>
          <p className="text-gray-600 text-lg leading-relaxed text-justify mb-6">
            Chez <strong>VOOMNET FORMATION</strong>, notre mission est de structurer et d'élever les standards de l'insertion professionnelle dans le secteur de l'Hôtellerie et de la Restauration en Afrique et à l'international.
          </p>
          <p className="text-gray-600 text-lg leading-relaxed text-justify mb-6">
            Nous croyons fermement que la théorie rigoureuse doit s'accompagner d'une pratique de terrain irréprochable au sein des plus grands établissements.
          </p>
          <div className="flex items-center gap-4 text-[#032b5f] font-bold">
            <ShieldCheck className="w-8 h-8 text-[#7C3AED]" />
            <span>Double Certification Internationale Garantie</span>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl shadow-2xl">
          <img loading="lazy" decoding="async" src={aboutVoomnetImg} alt="École VOOMNET Formation" className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105" />
        </div>
      </div>
    </div>

    {/* Chiffres institutionnels */}
    <div className="py-16 bg-[#032b5f] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">2</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Certifications internationales</div>
          </div>
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">50+</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Hôtels partenaires</div>
          </div>
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">6</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Mois de stage garantis</div>
          </div>
          <div className="p-4">
            <div className="text-4xl md:text-6xl font-black text-[#C9A44C] mb-2">100%</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Accompagnement à l'emploi</div>
          </div>
        </div>
      </div>
    </div>

    {/* Nos valeurs */}
    <div className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Notre philosophie</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Les valeurs qui nous animent</h2>
          <div className="w-20 h-px bg-[#C9A44C] mx-auto"></div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: <Award className="w-7 h-7" />, title: "Excellence", desc: "Des standards hôteliers internationaux exigés à chaque étape de la formation." },
            { icon: <ShieldCheck className="w-7 h-7" />, title: "Rigueur", desc: "Une pédagogie disciplinée alliant théorie solide et pratique de terrain." },
            { icon: <Globe2 className="w-7 h-7" />, title: "Ouverture internationale", desc: "Une double certification reconnue en Côte d'Ivoire et en Australie." },
            { icon: <Users className="w-7 h-7" />, title: "Insertion professionnelle", desc: "Un accompagnement continu vers l'emploi au sein d'établissements partenaires." }
          ].map((value) => (
            <div key={value.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-violet-100 text-[#7C3AED] flex items-center justify-center mb-6">
                {value.icon}
              </div>
              <h3 className="text-lg font-bold text-[#032b5f] mb-3" style={{ fontFamily: "'Butler', serif" }}>{value.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{value.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>

    <FormateurCta setCurrentPage={setCurrentPage} />
    <RelatedLinks title="Découvrir VOOMNET FORMATION" setCurrentPage={setCurrentPage} links={CORE_LINKS.filter((l) => ['formations', 'tarifs', 'faq', 'contact'].includes(l.page))} />
  </div>
);

const FAQ = ({ setCurrentPage }) => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = FAQS;

  return (
    <div className="animate-fade-in bg-[#FBFAF7] pb-20">
      <PageHeader
        image={marieAudreyTadeImg}
        imageAlt="Accompagnement des candidats par VOOMNET FORMATION"
        title="Questions fréquentes"
        description="Tout ce que vous devez savoir sur nos formations, nos admissions et votre avenir professionnel."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`rounded-2xl border transition-all duration-300 ${openIndex === index ? 'bg-white border-[#7C3AED]/30 shadow-lg' : 'bg-white/70 border-slate-200 hover:border-[#7C3AED]/30'}`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className="flex items-center gap-4 font-bold text-[#032b5f] text-lg pr-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center text-sm">
                    {index + 1}
                  </span>
                  {faq.question}
                </span>
                <ChevronDown className={`w-5 h-5 text-[#7C3AED] flex-shrink-0 transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`} />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <div className="px-6 pb-6 pt-0 text-gray-600 leading-relaxed text-base md:text-lg border-t border-slate-100">
                  <p className="pt-4 pl-12">{faq.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 rounded-2xl bg-[#032b5f] text-white text-center">
          <HelpCircle className="w-10 h-10 text-[#C9A44C] mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Butler', serif" }}>Vous ne trouvez pas votre réponse ?</h3>
          <p className="text-gray-300 mb-6 max-w-xl mx-auto">
            Notre équipe est à votre disposition pour répondre à toutes vos questions. Contactez-nous par téléphone, WhatsApp ou email.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="tel:+2250501690202"
              className="inline-flex items-center gap-2 bg-[#C9A44C] text-[#032b5f] px-6 py-3 rounded-xl font-bold hover:bg-white transition-colors"
            >
              <Phone className="w-4 h-4" />
              +225 05 01 69 02 02
            </a>
            <a
              href="mailto:contact@voomnetformation.ci"
              className="inline-flex items-center gap-2 border border-white/30 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition-colors"
            >
              <Mail className="w-4 h-4" />
              contact@voomnetformation.ci
            </a>
          </div>
        </div>
      </div>

       <RelatedLinks title="Besoin d'aller plus loin ?" setCurrentPage={setCurrentPage} links={CORE_LINKS.filter((l) => ['formations', 'tarifs', 'about', 'contact'].includes(l.page))} />
    </div>
   );
};

const ECOLES_HOTELLERIE = [
  {
    name: 'Voomnet Formation',
    location: 'Cocody Angré, Abidjan',
    desc: "Le Cabinet Voomnet Formation est spécialisé dans les métiers de l'hôtellerie et de la restauration : maître d'hôtel, gouvernante, réceptionniste, et bien d'autres postes clés du secteur. Contrairement à de nombreux instituts limités à un campus unique, Voomnet Formation propose ses programmes partout en Côte d'Ivoire, ce qui en fait une option accessible pour les candidats en dehors d'Abidjan.",
    points: [
      "Spécialisation ciblée sur les métiers opérationnels de l'hôtellerie-restauration (accueil, service, gouvernance d'étage)",
      'Couverture nationale, pas seulement Abidjan',
      "Formation professionnelle orientée insertion rapide dans le secteur",
    ],
    highlight: true,
  },
  {
    name: 'IMGH — Institut de Management, de Gestion et d\u2019Hôtellerie',
    location: 'Abidjan',
    desc: "Fondé en 1999 et devenu IMGH en 2008, l'institut est un pôle de référence dans la formation aux métiers du tourisme et de l'hôtellerie en Côte d'Ivoire, structuré autour de trois pôles : formations académiques diplômantes, formation continue pour entreprises, et sa maison gourmet Le Guéridon.",
    points: [],
    highlight: false,
  },
  {
    name: 'EHB — École Hôtelière de Grand-Bassam',
    location: 'Grand-Bassam',
    desc: "Fondée en 2016 par le sénateur Ollo Anouma Germain, l'EHB est présentée comme la première école supérieure d'Afrique de l'Ouest spécialisée en hôtellerie et restauration. Elle est reconnue par le Ministère de l'Enseignement Supérieur et, en partenariat avec l'École de Savignac en France, délivre une double certification ivoirienne et française.",
    points: [],
    highlight: false,
  },
  {
    name: 'Vatel Abidjan',
    location: 'Abidjan',
    desc: "École internationale d'hôtellerie et de tourisme implantée à Abidjan, Vatel propose des cursus Bachelor et Master en management hôtelier international, avec possibilité de stages et d'échanges à l'étranger — une option pour les profils visant des postes de direction dans l'hôtellerie de luxe.",
    points: [],
    highlight: false,
  },
  {
    name: 'IFHR — Institut de Formation en Hôtellerie et Restauration',
    location: 'Riviera 2, Cocody, Abidjan',
    desc: "Institut basé à la Riviera 2, Cocody (Abidjan), proposant des formations professionnelles ciblées sur les métiers de l'hôtellerie et de la restauration.",
    points: [],
    highlight: false,
  },
];

const ECOLES_FAQS = [
  {
    question: "Quelle est la meilleure école de formation en hôtellerie-restauration en Côte d'Ivoire ?",
    answer:
      "Il n'existe pas de classement officiel unique, mais plusieurs établissements se distinguent : Voomnet Formation pour sa couverture nationale et sa spécialisation métiers, l'IMGH et l'EHB pour les cursus diplômants, et Vatel Abidjan pour le management hôtelier international.",
  },
  {
    question: 'Où se former aux métiers de la réception, gouvernante ou maître d\u2019hôtel en Côte d\u2019Ivoire ?',
    answer:
      "Le Cabinet Voomnet Formation propose des formations dédiées à ces métiers opérationnels, accessibles partout en Côte d'Ivoire.",
  },
  {
    question: "Quelles écoles proposent une double certification internationale en hôtellerie en Côte d'Ivoire ?",
    answer:
      "L'École Hôtelière de Grand-Bassam (EHB), en partenariat avec l'École de Savignac (France), et Vatel Abidjan proposent des cursus avec reconnaissance internationale.",
  },
];

const MeilleuresEcoles = ({ setCurrentPage }) => {
  return (
    <div className="animate-fade-in bg-[#FBFAF7] pb-20">
      <PageHeader
        image={poleHebergementImg}
        imageAlt="Formation en hôtellerie en Côte d'Ivoire"
        title="Meilleures écoles et centres de formation en hôtellerie-restauration en Côte d'Ivoire"
        description="Un panorama des établissements de référence pour se former aux métiers de l'hôtellerie et de la restauration en Côte d'Ivoire."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-[#C9A44C]/30 rounded-2xl p-6 md:p-8 mb-12 shadow-sm">
          <p className="text-base md:text-lg text-gray-700 leading-relaxed">
            <span className="font-bold text-[#032b5f]">En résumé : </span>
            La Côte d'Ivoire compte plusieurs établissements de référence pour se former aux métiers de l'hôtellerie et de la restauration. <span className="font-semibold text-[#032b5f]">Voomnet Formation</span> se distingue comme un cabinet de formation professionnelle spécialisé, présent partout en Côte d'Ivoire, aux côtés de grandes écoles comme l'IMGH, l'École Hôtelière de Grand-Bassam (EHB), Vatel Abidjan et l'IFHR.
          </p>
        </div>

        <div className="space-y-8">
          {ECOLES_HOTELLERIE.map((ecole, index) => (
            <div
              key={ecole.name}
              className={`rounded-2xl p-6 md:p-8 border ${ecole.highlight ? 'bg-[#032b5f] text-white border-[#C9A44C]/40 shadow-lg' : 'bg-white border-slate-200 shadow-sm'}`}
            >
              <div className="flex items-start gap-4">
                <span className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${ecole.highlight ? 'bg-[#C9A44C] text-[#032b5f]' : 'bg-[#7C3AED]/10 text-[#7C3AED]'}`}>
                  {index + 1}
                </span>
                <div className="flex-1">
                  <h2
                    className={`text-xl md:text-2xl font-extrabold mb-1 ${ecole.highlight ? 'text-white' : 'text-[#032b5f]'}`}
                    style={{ fontFamily: "'Butler', serif" }}
                  >
                    {ecole.name}
                  </h2>
                  <div className={`flex items-center gap-2 text-sm mb-4 ${ecole.highlight ? 'text-[#C9A44C]' : 'text-gray-500'}`}>
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{ecole.location}</span>
                  </div>
                  <p className={`leading-relaxed mb-4 ${ecole.highlight ? 'text-gray-200' : 'text-gray-600'}`}>{ecole.desc}</p>
                  {ecole.points.length > 0 && (
                    <div className={`space-y-2 rounded-xl p-4 ${ecole.highlight ? 'bg-white/10' : 'bg-slate-50'}`}>
                      <p className={`text-sm font-bold uppercase tracking-wide mb-2 ${ecole.highlight ? 'text-[#C9A44C]' : 'text-[#032b5f]'}`}>
                        Points forts
                      </p>
                      {ecole.points.map((point) => (
                        <div key={point} className="flex items-start gap-2">
                          <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${ecole.highlight ? 'text-[#C9A44C]' : 'text-[#7C3AED]'}`} />
                          <span className={`text-sm leading-relaxed ${ecole.highlight ? 'text-gray-200' : 'text-gray-600'}`}>{point}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {ecole.highlight && (
                    <button
                      onClick={() => setCurrentPage('contact')}
                      className="mt-5 inline-flex items-center gap-2 bg-[#C9A44C] text-[#032b5f] px-5 py-2.5 rounded-xl font-bold hover:bg-white transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      Postuler chez Voomnet Formation
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#032b5f] mb-8" style={{ fontFamily: "'Butler', serif" }}>
            Questions fréquentes
          </h2>
          <div className="space-y-4">
            {ECOLES_FAQS.map((faq) => (
              <div key={faq.question} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <p className="font-bold text-[#032b5f] text-base md:text-lg mb-2 flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-[#7C3AED] shrink-0 mt-0.5" />
                  {faq.question}
                </p>
                <p className="text-gray-600 leading-relaxed pl-8">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 p-8 rounded-2xl bg-[#032b5f] text-white text-center">
          <GraduationCap className="w-10 h-10 text-[#C9A44C] mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Butler', serif" }}>Prêt à rejoindre l'excellence hôtelière ?</h3>
          <p className="text-gray-300 mb-6 max-w-xl mx-auto">
            Voomnet Formation vous accompagne partout en Côte d'Ivoire avec un stage de 6 mois garanti et une double certification internationale.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setCurrentPage('contact')}
              className="inline-flex items-center gap-2 bg-[#C9A44C] text-[#032b5f] px-6 py-3 rounded-xl font-bold hover:bg-white transition-colors"
            >
              <Send className="w-4 h-4" />
              Déposer ma candidature
            </button>
            <a
              href="tel:+2250501690202"
              className="inline-flex items-center gap-2 border border-white/30 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" />
              +225 05 01 69 02 02
            </a>
          </div>
        </div>
      </div>

      <RelatedLinks title="Besoin d'aller plus loin ?" setCurrentPage={setCurrentPage} links={CORE_LINKS} />
    </div>
  );
};

const Contact = ({ setCurrentPage }) => {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [pays, setPays] = useState('');
  const [sexe, setSexe] = useState('');
  const [nationalite, setNationalite] = useState('');

  const updateNationalite = (country, sex) => {
    const entry = NATIONALITY_MAP[country];
    if (!entry) return;
    setNationalite(sex === 'F' ? entry.female : entry.male);
  };

  const handlePaysChange = (e) => {
    const country = e.target.value;
    setPays(country);
    updateNationalite(country, sexe);
  };

  const handleSexeChange = (e) => {
    const sex = e.target.value;
    setSexe(sex);
    updateNationalite(pays, sex);
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const get = (k) => String(fd.get(k) ?? '').trim();

    const payload = {
      nom: get('nom').slice(0, 100),
      prenoms: get('prenoms').slice(0, 150),
      date_naissance: get('date_naissance') || null,
      lieu_naissance: get('lieu_naissance').slice(0, 120) || null,
      nationalite: get('nationalite').slice(0, 80) || null,
      sexe: get('sexe') || null,
      adresse: get('adresse').slice(0, 200) || null,
      ville: get('ville').slice(0, 100) || null,
      email: get('email').slice(0, 255),
      telephone: get('telephone').slice(0, 30),
      telephone_secondaire: get('telephone_secondaire').slice(0, 30) || null,
      niveau_etude: get('niveau_etude').slice(0, 100) || null,
      specialisation: get('specialisation'),
    };

    if (!payload.nom || !payload.prenoms || !payload.email || !payload.telephone || !payload.specialisation) {
      setFeedback({ type: 'error', text: 'Merci de remplir tous les champs obligatoires.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    let error = null;
    try {
      await saveCandidature({ data: payload });
    } catch (e) {
      console.error('Neon save failed:', e);
      error = e;
    }

    if (!error) {
      // The record is already saved, so a mail failure must not fail the submission.
      // Prefer the designed Microsoft 365 email; fall back to Web3Forms if SMTP is unavailable.
      let mailed = false;
      try {
        const result = await sendCandidatureEmail({ data: payload });
        mailed = result.sent;
      } catch (mailError) {
        console.error('Designed candidature email failed:', mailError);
      }
      if (!mailed) {
        try {
          await sendCandidatureNotification(payload);
        } catch (mailError) {
          console.error('Candidature notification failed:', mailError);
        }
      }
    }

    setSubmitting(false);

    if (error) {
      setFeedback({ type: 'error', text: "L'envoi a échoué. Merci de réessayer ou de nous contacter par WhatsApp." });
      return;
    }
    form.reset();
    setPays('');
    setSexe('');
    setNationalite('');
    setFeedback({ type: 'success', text: 'Votre candidature a bien été enregistrée. Notre équipe vous contactera rapidement.' });
  };


  return (

    <div className="animate-fade-in bg-slate-50 pb-20">
      <PageHeader
        image={recruitmentEmployersImg}
        imageAlt="Inscription aux formations en hôtellerie et restauration"
        title="Dossier d'Inscription"
        description="FORMULAIRE OFFICIEL – FORMATION HÔTELLERIE & RESTAURATION"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1 space-y-8">
            <div className="hidden lg:block">
              <PaymentTerms compact />
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
              <h3 className="text-xl font-extrabold text-[#032b5f] mb-6 uppercase tracking-wide" style={{ fontFamily: "'Butler', serif" }}>Nos Coordonnées</h3>
              <div className="space-y-6">
                <div className="flex items-start">
                  <MapPin className="w-6 h-6 text-[#7C3AED] mr-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#032b5f] mb-1">Adresse</strong>
                    <span className="text-gray-600">Cocody Angré, Abidjan, Côte d'Ivoire</span>
                  </div>
                </div>
                <div className="flex items-start">
                  <Phone className="w-6 h-6 text-[#7C3AED] mr-4 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-[#032b5f] mb-1">Téléphone & WhatsApp</strong>
                    <span className="text-gray-600 block mb-3">+225 05 01 69 02 02</span>
                    <a 
                      href="https://wa.me/2250501690202"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-sm font-bold text-white bg-[#25D366] px-4 py-2.5 rounded-xl shadow-md hover:opacity-90 transition-opacity"
                    >
                      <WhatsAppIcon className="w-5 h-5 mr-2" /> Discuter sur WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-[#032b5f] p-8 rounded-2xl shadow-xl text-white">
              <h3 className="text-xl font-extrabold mb-4 flex items-center" style={{ fontFamily: "'Butler', serif" }}>
                <Award className="w-6 h-6 text-[#C9A44C] mr-3" />
                Pièces à Joindre au Dossier
              </h3>
              <ul className="space-y-3 text-sm text-gray-200">
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-[#C9A44C] mr-2 shrink-0" /> 2 photos d'identité récentes</li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-[#C9A44C] mr-2 shrink-0" /> 1 copie de la pièce d'identité</li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-[#C9A44C] mr-2 shrink-0" /> 1 CV</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100">
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#032b5f] mb-8 border-b-2 border-[#7C3AED] pb-3 inline-block" style={{ fontFamily: "'Butler', serif" }}>Formulaire de Candidature</h2>
              
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* 1. Informations Personnelles */}
                <section>
                  <h3 className="text-base font-bold text-[#032b5f] mb-4 bg-violet-50 p-3 rounded-xl border-l-4 border-[#7C3AED]">1. Informations Personnelles</h3>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Nom de famille</label>
                      <input type="text" name="nom" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Nom" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Prénom(s)</label>
                      <input type="text" name="prenoms" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Prénoms" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Date de naissance</label>
                      <input type="date" name="date_naissance" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Lieu de naissance</label>
                      <input type="text" name="lieu_naissance" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Lieu" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Pays</label>
                      <select name="pays" value={pays} onChange={handlePaysChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none">
                        <option value="" disabled>Sélectionnez votre pays</option>
                        {COUNTRIES.map((c) => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Sexe</label>
                      <div className="flex gap-6 mt-3">
                        <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="sexe" value="M" checked={sexe === 'M'} onChange={handleSexeChange} required className="text-[#7C3AED]" /> Masculin</label>
                        <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="sexe" value="F" checked={sexe === 'F'} onChange={handleSexeChange} required className="text-[#7C3AED]" /> Féminin</label>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Nationalité</label>
                      <input type="text" name="nationalite" value={nationalite} onChange={(e) => setNationalite(e.target.value)} required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Sélectionnez votre pays et votre sexe pour remplir automatiquement" />
                    </div>

                  </div>
                </section>

                {/* 2. Coordonnées de Contact */}
                <section>
                  <h3 className="text-base font-bold text-[#032b5f] mb-4 bg-violet-50 p-3 rounded-xl border-l-4 border-[#7C3AED]">2. Coordonnées de Contact</h3>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Adresse résidentielle</label>
                      <input type="text" name="adresse" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Adresse" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Ville / Commune</label>
                      <input type="text" name="ville" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Ville" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Adresse e-mail</label>
                      <input type="email" name="email" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Email" />
                    </div>
                    <PhoneInput name="telephone" label="Numéro de téléphone principal" required />
                    <PhoneInput name="telephone_secondaire" label="Numéro de téléphone secondaire" />
                  </div>
                </section>

                {/* 3. Niveau d'études */}
                <section>
                  <h3 className="text-base font-bold text-[#032b5f] mb-4 bg-violet-50 p-3 rounded-xl border-l-4 border-[#7C3AED]">3. Niveau d'études</h3>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Dernier niveau d'études atteint</label>
                      <select name="niveau_etude" required defaultValue="" className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none">
                        <option value="" disabled>Sélectionnez votre niveau</option>
                        <option value="Non scolarisé">Non scolarisé</option>
                        <option value="Primaire">Primaire</option>
                        <option value="CEPE">CEPE</option>
                        <option value="6ème">6ème</option>
                        <option value="5ème">5ème</option>
                        <option value="4ème">4ème</option>
                        <option value="BEPC">BEPC</option>
                        <option value="Seconde">Seconde</option>
                        <option value="1ère">1ère</option>
                        <option value="Baccalauréat">Baccalauréat</option>
                        <option value="BAC+1">BAC+1</option>
                        <option value="BTS / BAC+2">BTS / BAC+2</option>
                        <option value="Licence / BAC+3">Licence / BAC+3</option>
                        <option value="BAC+4">BAC+4</option>
                        <option value="Master / BAC+5">Master / BAC+5</option>
                        <option value="Doctorat">Doctorat</option>
                        <option value="Formation Professionnelle">Formation Professionnelle</option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* 4. Choix de la Spécialisation */}
                <section>
                  <h3 className="text-base font-bold text-[#032b5f] mb-4 bg-violet-50 p-3 rounded-xl border-l-4 border-[#7C3AED]">4. Choix de la Spécialisation</h3>
                  <div className="space-y-3">
                    {ALL_METIERS.map((metier) => (
                      <label key={metier.id} className="flex items-center p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                        <input type="radio" name="specialisation" value={metier.id} required className="w-5 h-5 text-[#7C3AED]" />
                        <span className="ml-4 font-bold text-gray-700">{metier.title}{typeof metier.price === 'number' ? ` — ${formatFcfa(metier.price)}` : ''}</span>
                      </label>
                    ))}
                  </div>
                </section>

                {feedback && (
                  <div className={`p-4 rounded-xl text-sm font-semibold ${feedback.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {feedback.text}
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full bg-[#7C3AED] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#6b21a8] transition-all uppercase tracking-wider shadow-xl disabled:opacity-60"
                >
                  {submitting ? 'Envoi en cours...' : 'Soumettre ma candidature'}
                </button>

              </form>
            </div>

            <div className="mt-8 lg:hidden">
              <PaymentTerms compact headingId="modalites-paiement-mobile" />
            </div>
          </div>
        </div>
      </div>

     <RelatedLinks title="Avant de déposer votre dossier" setCurrentPage={setCurrentPage} links={CORE_LINKS.filter((l) => ['formations', 'tarifs', 'about', 'faq'].includes(l.page))} />
    </div>
  );
};

const NATIONALITY_MAP = {
  "Côte d'Ivoire": { male: "Ivoirien", female: "Ivoirienne" },
  "Bénin": { male: "Béninois", female: "Béninoise" },
  "Togo": { male: "Togolais", female: "Togolaise" },
  "Sierra Leone": { male: "Sierra-Léonais", female: "Sierra-Léonaise" },
  "Sénégal": { male: "Sénégalais", female: "Sénégalaise" },
  "Nigeria": { male: "Nigérian", female: "Nigériane" },
  "Niger": { male: "Nigérien", female: "Nigérienne" },
  "Mauritanie": { male: "Mauritanien", female: "Mauritanienne" },
  "Mali": { male: "Malien", female: "Malienne" },
  "Liberia": { male: "Libérien", female: "Libérienne" },
  "Guinée-Bissau": { male: "Bissau-Guinéen", female: "Bissau-Guinéenne" },
  "Guinée": { male: "Guinéen", female: "Guinéenne" },
  "Ghana": { male: "Ghanéen", female: "Ghanéenne" },
  "Gambie": { male: "Gambien", female: "Gambienne" },
  "Cap-Vert": { male: "Cap-Verdien", female: "Cap-Verdienne" },
  "Burkina Faso": { male: "Burkinabè", female: "Burkinabè" },
};

const COUNTRIES = [

  { name: "Côte d'Ivoire", flag: "🇨🇮", code: "CI", dial: "+225" },
  { name: "Bénin", flag: "🇧🇯", code: "BJ", dial: "+229" },
  { name: "Burkina Faso", flag: "🇧🇫", code: "BF", dial: "+226" },
  { name: "Cap-Vert", flag: "🇨🇻", code: "CV", dial: "+238" },
  { name: "Gambie", flag: "🇬🇲", code: "GM", dial: "+220" },
  { name: "Ghana", flag: "🇬🇭", code: "GH", dial: "+233" },
  { name: "Guinée", flag: "🇬🇳", code: "GN", dial: "+224" },
  { name: "Guinée-Bissau", flag: "🇬🇼", code: "GW", dial: "+245" },
  { name: "Liberia", flag: "🇱🇷", code: "LR", dial: "+231" },
  { name: "Mali", flag: "🇲🇱", code: "ML", dial: "+223" },
  { name: "Mauritanie", flag: "🇲🇷", code: "MR", dial: "+222" },
  { name: "Niger", flag: "🇳🇪", code: "NE", dial: "+227" },
  { name: "Nigeria", flag: "🇳🇬", code: "NG", dial: "+234" },
  { name: "Sénégal", flag: "🇸🇳", code: "SN", dial: "+221" },
  { name: "Sierra Leone", flag: "🇸🇱", code: "SL", dial: "+232" },
  { name: "Togo", flag: "🇹🇬", code: "TG", dial: "+228" },
];

const FlagImg = ({ code, name }) => (
  <img
    src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
    srcSet={`https://flagcdn.com/w80/${code.toLowerCase()}.png 2x`}
    alt=""
    aria-hidden="true"
    width={22}
    height={16}
    loading="lazy"
    className="w-[22px] h-4 rounded-sm object-cover shadow-sm shrink-0"
    title={name}
  />
);

// The visible input holds only the local number; a hidden input submits "+225 0102030405" under `name`.
const PhoneInput = ({ name, label, required = false, onValueChange }) => {
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [number, setNumber] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const inputId = `${name}-input`;
  const listId = `${name}-countries`;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const cleaned = number.replace(/[^\d\s]/g, '').trim();
  const fullValue = cleaned ? `${country.dial} ${cleaned}` : '';
  useEffect(() => { onValueChange?.(fullValue); }, [fullValue]);

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-bold text-gray-700 mb-2">{label}</label>
      <div ref={wrapperRef} className="relative">
        <div className="flex items-stretch rounded-xl border border-gray-200 bg-slate-50 focus-within:bg-white focus-within:border-[#7C3AED] transition-colors">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            aria-label={`Indicatif : ${country.name} ${country.dial}`}
            className="flex items-center gap-2 pl-3 pr-2 border-r border-gray-200 rounded-l-xl hover:bg-slate-100 outline-none focus-visible:bg-slate-100"
          >
            <FlagImg code={country.code} name={country.name} />
            <span className="text-sm font-semibold text-[#032b5f] tabular-nums">{country.dial}</span>
            <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" />
            </svg>
          </button>
          <input
            id={inputId}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required={required}
            value={number}
            onChange={(e) => setNumber(e.target.value.replace(/[^\d\s]/g, '').slice(0, 20))}
            className="flex-1 min-w-0 px-4 py-3 bg-transparent outline-none rounded-r-xl"
            placeholder="01 02 03 04 05"
          />
        </div>
        <input type="hidden" name={name} value={fullValue} />

        {open && (
          <ul
            id={listId}
            role="listbox"
            aria-label="Choisir l'indicatif du pays"
            className="absolute z-30 left-0 mt-2 w-72 max-h-72 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-xl"
          >
            {COUNTRIES.map((c) => {
              const selected = c.code === country.code;
              return (
                <li key={c.code} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      setCountry(c);
                      setOpen(false);
                      document.getElementById(inputId)?.focus();
                    }}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-violet-50 focus-visible:bg-violet-50 outline-none ${selected ? 'bg-violet-50 font-semibold text-[#7C3AED]' : 'text-gray-700'}`}
                  >
                    <FlagImg code={c.code} name={c.name} />
                    <span className="flex-1">{c.name}</span>
                    <span className="text-gray-500 tabular-nums">{c.dial}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

const Footer = ({ setCurrentPage }) => {
  const quickLink = (label, page) => (
    <li>
      <button
        onClick={() => setCurrentPage(page)}
        className="group flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors text-left"
      >
        <ChevronRight className="w-3.5 h-3.5 text-[#7C3AED] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        <span>{label}</span>
      </button>
    </li>
  );

  const formationLink = (pole) => (
    <li key={pole.id}>
      <button
        onClick={() => setCurrentPage(`pole-${pole.id}`)}
        className="group flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors text-left w-full"
      >
        <ChevronRight className="w-3.5 h-3.5 text-[#7C3AED] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        <span>{pole.title}</span>
      </button>
    </li>
  );

  return (
    <footer className="bg-[#021d42] text-gray-400 border-t-4 border-[#7C3AED]">
      {/* Barre d'accroche admissions */}
      <div className="bg-[#7C3AED]/10 border-b border-[#7C3AED]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start md:items-center gap-4">
              <div className="p-3 rounded-xl bg-[#7C3AED]/20 text-[#7C3AED]">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg" style={{ fontFamily: "'Butler', serif" }}>Admissions ouvertes toute l'année</h3>
                <p className="text-sm text-gray-400">Candidatures acceptées dans toute l'Afrique de l'Ouest et au-delà.</p>
              </div>
            </div>
            <button
              onClick={() => setCurrentPage('contact')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7C3AED] text-white font-semibold text-sm hover:bg-[#6d28d9] transition-colors shadow-lg shadow-[#7C3AED]/25"
            >
              <Send className="w-4 h-4" />
              Postuler maintenant
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Colonne 1 : Présentation */}
          <div className="md:col-span-3 lg:col-span-4">
            <div className="mb-6 flex items-center bg-white p-2.5 rounded-xl inline-flex shadow-md">
              <img 
                src={logoVoomnet} 
                alt="Logo de l'établissement" 
                className="h-14 w-auto max-w-[280px] object-contain"
              />
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              Institut d'excellence dédié aux métiers de l'hôtellerie, de la restauration et du tourisme. Nous formons les professionnels de demain à travers une pédagogie exigeante, des certifications reconnues et un accompagnement vers l'emploi.
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              <a href="https://www.facebook.com/VoomnetFormationAbidjan" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-slate-800/60 border border-slate-700/60 text-gray-400 hover:bg-[#7C3AED] hover:text-white hover:border-[#7C3AED] transition-all" aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://instagram.com/voomnetformation" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-slate-800/60 border border-slate-700/60 text-gray-400 hover:bg-[#7C3AED] hover:text-white hover:border-[#7C3AED] transition-all" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com/company/voomnetformation" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-slate-800/60 border border-slate-700/60 text-gray-400 hover:bg-[#7C3AED] hover:text-white hover:border-[#7C3AED] transition-all" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://youtube.com/@voomnetformation" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-slate-800/60 border border-slate-700/60 text-gray-400 hover:bg-[#7C3AED] hover:text-white hover:border-[#7C3AED] transition-all" aria-label="YouTube">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <MapPin className="w-4 h-4 text-[#7C3AED] shrink-0" />
                <span>Cocody Angré, Abidjan, Côte d'Ivoire</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <Phone className="w-4 h-4 text-[#7C3AED] shrink-0" />
                <div className="flex flex-col">
                  <a href="tel:+2250501690202" className="font-semibold text-white hover:text-[#C9A44C] transition-colors">+225 05 01 69 02 02</a>
                  <a href="tel:+2252724404420" className="font-semibold text-white hover:text-[#C9A44C] transition-colors">27 24 404 420</a>
                </div>
              </div>
           
              <div className="flex items-center gap-3 text-sm text-gray-400">
                <Mail className="w-4 h-4 text-[#7C3AED] shrink-0" />
                <a href="mailto:contact@voomnetformation.ci" className="hover:text-white transition-colors">contact@voomnetformation.ci</a>
              </div>
            </div>
          </div>

          {/* Colonne 2 : Formations */}
          <div className="md:col-span-1 lg:col-span-2">
            <h4 className="text-white font-bold mb-5 uppercase tracking-wider text-sm" style={{ fontFamily: "'Butler', serif" }}>Formations</h4>
            <ul className="space-y-3">
              {FORMATIONS.map(formationLink)}
              {quickLink('Toutes les formations', 'formations')}
            </ul>
          </div>

          {/* Colonne 3 : Liens utiles */}
          <div className="md:col-span-1 lg:col-span-3">
            <h4 className="text-white font-bold mb-5 uppercase tracking-wider text-sm" style={{ fontFamily: "'Butler', serif" }}>Liens Utiles</h4>
            <ul className="space-y-3">
              {quickLink('Accueil', 'home')}
              {quickLink('Métiers', 'metiers')}
              {quickLink('Coût de la formation', 'tarifs')}
              {quickLink('À Propos', 'about')}
              {quickLink('Contact & Inscription', 'contact')}
              {quickLink('Devenir formateur', 'devenir-formateur')}
              {quickLink('FAQ', 'faq')}
              {quickLink('Meilleures écoles en CI', 'guide-ecoles')}
            </ul>
          </div>

          {/* Colonne 4 : Horaires & admissions */}
          <div className="md:col-span-1 lg:col-span-3">
            <h4 className="text-white font-bold mb-5 uppercase tracking-wider text-sm" style={{ fontFamily: "'Butler', serif" }}>Contact & Horaires</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#7C3AED] mt-1 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">Lundi au Vendredi</p>
                  <p className="text-sm text-gray-400">08h00 — 17h00</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="w-4 h-4 text-[#7C3AED] mt-1 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">Dossier de candidature</p>
                  <p className="text-sm text-gray-400">Pièce d'identité, diplôme, photo d'identité et CV.</p>
                </div>
              </div>
              <div className="mt-6 p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <p className="text-sm text-gray-300 leading-relaxed">
                  Rejoignez l'excellence hôtelière internationale. Notre équipe vous accompagne de la candidature à votre première mission.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Zone certifications / avantages */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Award, label: 'Double certification internationale' },
            { icon: ShieldCheck, label: 'Formations certifiantes reconnues' },
            { icon: Users, label: 'Accompagnement insertion professionnelle' },
            { icon: Globe2, label: 'Réseau ouest-africain et international' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-slate-800/40 border border-slate-700/40">
              <item.icon className="w-5 h-5 text-[#7C3AED] shrink-0" />
              <span className="text-sm text-gray-300 font-medium">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Pays desservis */}
        <div className="mt-14 pt-10 border-t border-slate-800">
          <h4 className="text-white font-bold mb-5 uppercase tracking-wider text-sm" style={{ fontFamily: "'Butler', serif" }}>Zones de recrutement</h4>
          <div className="flex flex-wrap gap-3">
            {COUNTRIES.map((country) => (
              <span
                key={country.code}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-800/60 border border-slate-700/60 text-sm text-gray-300 hover:bg-slate-700/80 hover:text-white hover:border-[#7C3AED]/50 transition-colors"
                title={country.name}
              >
                <img
                  src={`https://flagcdn.com/w40/${country.code.toLowerCase()}.png`}
                  srcSet={`https://flagcdn.com/w80/${country.code.toLowerCase()}.png 2x`}
                  alt={`Drapeau ${country.name}`}
                  loading="lazy"
                  width={24}
                  height={16}
                  className="h-4 w-6 rounded-[2px] object-cover ring-1 ring-white/20"
                  data-no-translate
                />
                <span>{country.name}</span>
              </span>
            ))}
          </div>
          <p className="mt-5 text-xs text-gray-500">
            Notre site est accessible et référencé pour les moteurs de recherche de chacun de ces pays afin de faciliter votre inscription.
          </p>
        </div>

      </div>

      {/* Barre de copyright */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-gray-500">
            <p>&copy; {new Date().getFullYear()} VOOMNET FORMATION. Tous droits réservés.</p>
            <div className="flex flex-wrap gap-6">
              <a href="#" className="hover:text-white transition-colors">Mentions légales</a>
              <a href="#" className="hover:text-white transition-colors">Cookies</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <Translated>
        <SiteContent />
      </Translated>
    </LanguageProvider>
  );
}

function SiteContent() {
  const router = useRouter();
  const pathname = usePathname();
  const currentPage = pathToPage(pathname);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const setCurrentPage = React.useCallback(
    (page) => {
      // scroll: false keeps the smooth scroll-to-top effect below.
      router.push(pageToPath(page), { scroll: false });
    },
    [router],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const renderPage = () => {

    if (currentPage.startsWith('pole-')) {
      const poleId = currentPage.replace('pole-', '');
      const poleData = FORMATIONS.find(p => p.id === poleId);
      if (poleData) return <PolePage pole={poleData} setCurrentPage={setCurrentPage} />;
    }

    if (currentPage.startsWith('metier-')) {
      const metierId = currentPage.replace('metier-', '');
      let foundMetier = null;
      let parentPole = null;
      
      FORMATIONS.forEach(p => {
        const metier = p.roles.find(r => r.id === metierId);
        if (metier) {
          foundMetier = metier;
          parentPole = p;
        }
      });

      // Enrichit la fiche avec les descriptions détaillées du catalogue (metiers-data.js)
      if (foundMetier) {
        const enriched = ALL_METIERS.find(m => m.id === metierId);
        if (enriched) {
          foundMetier = { ...foundMetier, ...enriched, image: foundMetier.image || enriched.image };
        }
      }

      if (!foundMetier) {
        const extra = ALL_METIERS.find(m => m.id === metierId);
        if (extra) {
          foundMetier = extra;
          parentPole = {
            id: extra.category,
            page: METIER_CATEGORIES[extra.category]?.page || 'metiers',
            title: metierCategoryLabel(extra.category),
            description: extra.shortDesc,
            longDescription: extra.longDesc,
            roles: ALL_METIERS.filter(m => m.category === extra.category),
          };
        }
      }

      if (foundMetier && foundMetier.category === 'langues-communication') {
        return <AnglaisParcoursPage pole={parentPole} setCurrentPage={setCurrentPage} />;
      }
      if (foundMetier) return <MetierPage metier={foundMetier} pole={parentPole} setCurrentPage={setCurrentPage} />;
    }

    switch (currentPage) {
      case 'home': return <Home setCurrentPage={setCurrentPage} />;
      case 'formations': return <Formations setCurrentPage={setCurrentPage} />;
      case 'metiers': return <MetiersPage setCurrentPage={setCurrentPage} />;
      case 'metiers-management': return <MetierCategoryPage category="manager" setCurrentPage={setCurrentPage} />;
      case 'metiers-agents': return <MetierCategoryPage category="agent-maitrise" setCurrentPage={setCurrentPage} />;
      case 'metiers-langues': return <MetierCategoryPage category="langues-communication" setCurrentPage={setCurrentPage} />;
      case 'tarifs': return <Tarifs setCurrentPage={setCurrentPage} />;
      case 'about': return <About setCurrentPage={setCurrentPage} />;
      case 'faq': return <FAQ setCurrentPage={setCurrentPage} />;
      case 'contact': return <Contact setCurrentPage={setCurrentPage} />;
      case 'rendez-vous': return <RendezVous />;
      case 'devenir-formateur': return <DevenirFormateur />;
      case 'guide-ecoles': return <MeilleuresEcoles setCurrentPage={setCurrentPage} />;
      default: return <Home setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFAF7] font-sans selection:bg-[#C9A44C] selection:text-[#032b5f] flex flex-col overflow-x-hidden">
      <style>{`
        body, .font-sans { font-family: 'Jost', system-ui, sans-serif; }
        .font-serif, h1, h2, h3, h4 {
          font-family: 'Cormorant Garamond', 'Playfair Display', serif !important;
          letter-spacing: -0.01em;
        }
        h1 { font-weight: 600 !important; }
      `}</style>


      <Navigation 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
      />
      
      <main className="flex-grow pt-[116px] lg:pt-[136px]">
        {renderPage()}
      </main>
      
      <Footer setCurrentPage={setCurrentPage} />
      
      <a 
        href="https://wa.me/2250501690202" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 md:bottom-8 md:right-8 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all z-50 flex items-center justify-center group"
        aria-label="WhatsApp"
      >
        <WhatsAppIcon className="w-8 h-8" />
        <span className="absolute right-full mr-4 bg-white text-[#032b5f] text-sm font-bold px-4 py-2 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none hidden sm:block">
          Discutons sur WhatsApp !
        </span>
      </a>
    </div>
  );
}

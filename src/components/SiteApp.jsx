import React, { useState } from 'react';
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
  Sparkles
} from 'lucide-react';

const WhatsAppIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
  </svg>
);

const FORMATIONS = [
  {
    id: 'hebergement',
    title: 'Pôle Hébergement',
    icon: <BedDouble className="w-8 h-8" />,
    description: 'Gestion des chambres, propreté et confort des résidents.',
    longDescription: 'Formez-vous aux métiers de l\'étage. Garantissez le bien-être et le confort des clients tout au long de leur séjour grâce à un service impeccable.',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    roles: [
      {
        id: 'gouvernante',
        title: 'Gouvernante générale',
        shortDesc: 'Responsable suprême de la propreté et du standing des étages.',
        longDesc: 'Dirigez l\'équipe des valets et femmes de chambres, contrôlez la qualité des suites et gérez le linge et les stocks de l\'hôtel.',
        image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 1 — Organisation et supervision du service d'étage",
          "Module 2 — Contrôle qualité et inspection",
          "Module 3 — Gestion des stocks, du linge et des produits"
        ]
      },
      {
        id: 'valet-femme-chambre',
        title: 'Valet / Femme de chambre',
        shortDesc: 'Les artisans de la propreté et du confort des chambres.',
        longDesc: 'Maîtrisez les techniques rigoureuses de nettoyage et de mise en place des chambres et suites selon les standards 5 étoiles.',
        image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 4 — Techniques de nettoyage et remise en état",
          "Module 5 — Normes d'hygiène, sécurité et protocoles",
          "Module 6 — Organisation du travail quotidien et relation client"
        ]
      },
      {
        id: 'equipier-etage',
        title: 'Équipiers d\'étage / Agent sanitaire',
        shortDesc: 'Garant de la propreté des grands espaces et de la désinfection.',
        longDesc: 'Assurez l\'entretien des parties communes, la gestion des équipements lourds et l\'application stricte des protocoles sanitaires.',
        image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 7 — Entretien des parties communes et circulation",
          "Module 8 — Hygiène sanitaire et gestion des déchets",
          "Module 9 — Sécurité, maintenance de premier niveau"
        ]
      }
    ]
  },
  {
    id: 'restauration',
    title: 'Pôle Restauration',
    icon: <ChefHat className="w-8 h-8" />,
    description: 'Maîtrisez l\'art culinaire et l\'excellence du service en salle.',
    longDescription: 'Ce pôle regroupe les métiers de la cuisine et de la salle. De la création culinaire au service d\'exception, préparez-vous aux exigences des plus grands établissements.',
    image: 'https://fr.wfp.org/sites/default/files/styles/max_width_600/public/images/news/WF11009093%2020240324_FRA_Paris_Chef-Abegan_WFP_Evelyn-Fey.jpg?itok=61x5UbH4',
    roles: [
      {
        id: 'serveur-hotesse',
        title: 'Serveur / Hôtesse d\'accueil',
        shortDesc: 'Le visage souriant et efficace du service client.',
        longDesc: 'Maîtrisez les techniques de prise de commande, le port du plateau et l\'art du placement des clients avec élégance.',
        image: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 1 — Accueil, réservations et placement",
          "Module 2 — Service à table et prise de commande",
          "Module 3 — Gestion des réclamations et de la caisse"
        ]
      },
      {
        id: 'maitre-hotel',
        title: 'Maître d\'hôtel',
        shortDesc: 'Superviseur de l\'accueil et du service en salle.',
        longDesc: 'Accueillez la clientèle VIP, coordonnez le service des tables et veillez à l\'excellence de chaque détail pendant le service.',
        image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 4 — Organisation et supervision du service en salle",
          "Module 5 — Relation client et gestion des réclamations",
          "Module 6 — Management de l'équipe et contrôle qualité"
        ]
      },
      {
        id: 'commis-cuisine',
        title: 'Commis de cuisine',
        shortDesc: 'La porte d\'entrée vers les grandes brigades culinaires.',
        longDesc: 'Apprenez les bases fondamentales de la haute gastronomie. Vous assisterez les chefs de partie et préparerez les ingrédients avec précision.',
        image: 'https://images.unsplash.com/photo-1595295333158-4742f28fbd85?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 7 — Hygiène, HACCP et sécurité au poste",
          "Module 8 — Mise en place et assistance au chef de partie"
        ]
      }
    ]
  },
  {
    id: 'reception',
    title: 'Pôle Réception / Réservation',
    icon: <Building2 className="w-8 h-8" />,
    description: 'L\'art de l\'accueil, la conciergerie et la gestion des séjours.',
    longDescription: 'De la réception chaleureuse à la gestion des requêtes VIP, devenez le visage de l\'établissement et assurez une expérience client fluide.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    roles: [
      {
        id: 'receptionniste',
        title: 'Réceptionniste et Agent d\'accueil',
        shortDesc: 'Le premier et le dernier sourire de l\'hôtel.',
        longDesc: 'Maîtrisez les logiciels hôteliers, l\'accueil des clients internationaux, la gestion des réservations et la facturation.',
        image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 1 — Accueil, check-in/check-out et planning des chambres",
          "Module 2 — Gestion des réservations et des canaux de distribution",
          "Module 3 — Supervision de l'équipe et situations délicates"
        ]
      },
      {
        id: 'audit-nuit',
        title: 'Audit de Nuit',
        shortDesc: 'Clôture comptable et sécurité nocturne de l\'établissement.',
        longDesc: 'Gérez la clôture journalière des comptes, assurez la sécurité des clients pendant la nuit et traitez les demandes nocturnes.',
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 4 — Clôture journalière et contrôle des transactions",
          "Module 5 — Sécurité, veille et gestion des situations d'urgence de nuit",
          "Module 6 — Rapports de nuit et transmission à l'équipe du matin"
        ]
      },
      {
        id: 'concierge',
        title: 'Concierge et Responsable Client',
        shortDesc: 'Le créateur d\'expériences sur-mesure pour les clients.',
        longDesc: 'Répondez aux demandes les plus exigeantes (réservations, excursions, services exclusifs) avec un sens inné du service.',
        image: 'https://images.unsplash.com/photo-1561501900-3701fa6a0864?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          "Module 7 — Service de conciergerie et recommandations",
          "Module 8 — Gestion des bagages et services voiturier/transport",
          "Module 9 — Expérience client globale et demandes spéciales"
        ]
      }
    ]
  },
  {
    id: 'langues',
    title: 'Pôle Langues & Communication',
    icon: <Globe2 className="w-8 h-8" />,
    description: 'Maîtrisez l\'anglais hôtelier indispensable à l\'international.',
    longDescription: 'Dans l\'hôtellerie de luxe et les standards internationaux, l\'anglais est la clé absolue. Ce pôle propose des programmes sur mesure pour tous les niveaux.',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
    roles: [
      {
        id: 'anglais-tourisme-hotellerie',
        title: 'Anglais Professionnel du Tourisme et de l\'Hôtellerie',
        shortDesc: 'Programme intensif complet : des bases à la spécialisation hôtelière.',
        longDesc: 'Idéal pour ceux qui souhaitent une maîtrise professionnelle ciblée. Le parcours est divisé en 3 modules progressifs, allant de l\'acquisition des bases à la consolidation, jusqu\'à la spécialisation absolue dans le vocabulaire du tourisme et de l\'hospitalité.',
        image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
        modules: [
          {
            name: "Module prérequis 1 — Bases de la langue anglaise",
            duration: "50 h",
            days: "7 jours",
            organization: "6 jours × 7 h + 1 jour × 4 h"
          },
          {
            name: "Module prérequis 2 — Consolidation avant la spécialisation touristique",
            duration: "50 h",
            days: "7 jours",
            organization: "6 jours × 7 h + 1 jour × 4 h"
          },
          {
            name: "Module de formation Niveau 3 — ANGLAIS DU TOURISME ET DE L'HÔTELLERIE",
            duration: "40 h",
            days: "6 jours",
            organization: "4 jours × 6 h + 2 jours × 8 h"
          }
        ]
      }
    ]
  }
];

const HeroSlider = ({ setCurrentPage }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title1: "Former l'élite africaine",
      title2: "de l'hospitalité",
      title3: "et de la restauration",
      subtitle: "Double certification internationale (Côte d'Ivoire & Australie) et stage de 6 mois garanti dans les plus grands hôtels.",
      image: "https://fr.wfp.org/sites/default/files/styles/max_width_600/public/images/news/WF11009093%2020240324_FRA_Paris_Chef-Abegan_WFP_Evelyn-Fey.jpg?itok=61x5UbH4"
    },
    {
      title1: "Apprendre en classe,",
      title2: "Pratiquer en hôtel,",
      title3: "Réussir en entreprise",
      subtitle: "Des infrastructures modernes, un corps professoral d'exception et une insertion professionnelle rapide.",
      image: "https://i.pinimg.com/1200x/f9/3a/c5/f93ac500c40ce5d24fb3bc389ebe1776.jpg"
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
          <div className="absolute inset-0 bg-gradient-to-r from-[#032b5f] via-[#032b5f]/85 to-[#032b5f]/40 z-10"></div>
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
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold leading-tight mb-6" style={{ fontFamily: "'Butler', serif" }}>
            <span className="block">{slides[currentSlide].title1}</span>
            <span className="block">{slides[currentSlide].title2}</span>
            <span className="block text-amber-400">
              {slides[currentSlide].title3}
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-2xl leading-relaxed">
            {slides[currentSlide].subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => setCurrentPage('contact')}
              className="bg-[#7C3AED] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#6b21a8] transition-all flex items-center justify-center uppercase text-sm tracking-wider shadow-xl transform hover:-translate-y-1 duration-300"
            >
              Je candidate maintenant
              <ChevronRight className="ml-2 w-5 h-5" />
            </button>
            <button 
              onClick={() => setCurrentPage('formations')}
              className="border-2 border-white/40 bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-bold hover:bg-white hover:text-[#032b5f] transition-all uppercase text-sm tracking-wider text-center shadow-lg"
            >
              Explorer nos formations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Navigation = ({ currentPage, setCurrentPage, isMenuOpen, setIsMenuOpen }) => {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="bg-white fixed top-0 left-0 w-full z-50 shadow-lg border-b border-gray-100 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 md:h-24">
          <div className="flex items-center cursor-pointer" onClick={() => setCurrentPage('home')}>
            <div className="flex-shrink-0 flex items-center bg-white p-1 rounded-xl">
              <img 
                src="https://lh3.googleusercontent.com/TREDi3TKWMk5HFkDMZ2UObQoNVaixSCxRbhgLdijMvMEUXmEwgPeG0knFkAH3DBbErhieNNTHwdMoeDZ=w1904" 
                alt="Logo VOOMNET Formation" 
                className="h-10 md:h-14 w-auto object-contain"
              />
              <span className="ml-2 md:ml-3 text-base md:text-xl font-black uppercase tracking-tight flex items-center" style={{ fontFamily: "'Butler', serif" }}>
                <span className="text-[#032b5f]">Voomnet</span>
                <span className="text-[#7C3AED] ml-1.5">Formation</span>
              </span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8 h-full">
            <button
              onClick={() => setCurrentPage('home')}
              className={`${currentPage === 'home' ? 'text-[#7C3AED] font-bold border-b-2 border-[#7C3AED]' : 'text-[#032b5f] hover:text-[#7C3AED]'} transition-colors uppercase text-sm tracking-wider h-full flex items-center font-semibold`}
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
                className={`${currentPage === 'formations' || currentPage.startsWith('pole-') ? 'text-[#7C3AED] font-bold border-b-2 border-[#7C3AED]' : 'text-[#032b5f] hover:text-[#7C3AED]'} transition-colors uppercase text-sm tracking-wider flex items-center h-full font-semibold`}
              >
                Nos Formations
                <ChevronDown className="w-4 h-4 ml-1" />
              </button>
              
              {showDropdown && (
                <div className="absolute top-[100%] left-0 w-72 bg-white shadow-2xl rounded-b-2xl overflow-hidden border-t-2 border-[#7C3AED] z-50">
                  <div className="py-2">
                    <button 
                      onClick={() => { setCurrentPage('formations'); setShowDropdown(false); }}
                      className="w-full text-left px-5 py-3 text-xs font-bold text-[#032b5f] hover:bg-slate-50 border-b border-gray-100 uppercase tracking-wider flex items-center justify-between"
                    >
                      Tous les Pôles <ChevronRight className="w-4 h-4 text-[#7C3AED]" />
                    </button>
                    {FORMATIONS.map(pole => (
                      <button
                        key={pole.id}
                        onClick={() => { setCurrentPage(`pole-${pole.id}`); setShowDropdown(false); }}
                        className="w-full text-left px-5 py-3 text-sm text-gray-700 hover:text-[#7C3AED] hover:bg-violet-50 transition-colors flex items-center font-medium group"
                      >
                        <span className="w-6 h-6 mr-3 flex items-center justify-center text-[#032b5f] group-hover:text-[#7C3AED]">
                          {pole.icon}
                        </span>
                        {pole.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setCurrentPage('about')}
              className={`${currentPage === 'about' ? 'text-[#7C3AED] font-bold border-b-2 border-[#7C3AED]' : 'text-[#032b5f] hover:text-[#7C3AED]'} transition-colors uppercase text-sm tracking-wider h-full flex items-center font-semibold`}
            >
              À Propos
            </button>
            <button
              onClick={() => setCurrentPage('contact')}
              className={`${currentPage === 'contact' ? 'text-[#7C3AED] font-bold border-b-2 border-[#7C3AED]' : 'text-[#032b5f] hover:text-[#7C3AED]'} transition-colors uppercase text-sm tracking-wider h-full flex items-center font-semibold`}
            >
              Contact
            </button>
            
            <div className="flex items-center h-full ml-2 lg:ml-4 gap-3 lg:gap-6">
              <a href="tel:+2250501690202" className="hidden lg:flex items-center text-[#032b5f] hover:text-[#7C3AED] transition-colors font-bold whitespace-nowrap">
                <Phone className="w-5 h-5 mr-1.5 text-[#7C3AED]" />
                <span className="text-sm">+225 05 01 69 02 02</span>
              </a>
              <button 
                onClick={() => setCurrentPage('contact')}
                className="bg-[#7C3AED] text-white px-5 lg:px-6 py-2.5 rounded-xl font-bold hover:bg-[#6b21a8] transition-all uppercase text-xs lg:text-sm shadow-md whitespace-nowrap"
              >
                S'inscrire
              </button>
            </div>
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-[#032b5f] hover:text-[#7C3AED] p-2 rounded-xl"
              aria-label="Menu"
            >
              {isMenuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
            </button>
          </div>
        </div>
      </div>

      <div className={`md:hidden bg-white border-t border-gray-100 shadow-2xl overflow-hidden transition-all duration-300 ${isMenuOpen ? 'max-h-screen py-4' : 'max-h-0'}`}>
        <div className="px-4 space-y-2">
          <a href="tel:+2250501690202" className="flex items-center justify-center w-full bg-violet-50 text-[#032b5f] px-4 py-3 rounded-xl text-base font-bold mb-2 border border-violet-100">
            <Phone className="w-5 h-5 mr-2 text-[#7C3AED]" />
            +225 05 01 69 02 02
          </a>
          <button
            onClick={() => { setCurrentPage('home'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'home' ? 'bg-violet-50 text-[#7C3AED]' : 'text-[#032b5f]'}`}
          >
            Accueil
          </button>
          
          <div className="py-1">
            <button
              onClick={() => { setCurrentPage('formations'); setIsMenuOpen(false); }}
              className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'formations' ? 'bg-violet-50 text-[#7C3AED]' : 'text-[#032b5f]'}`}
            >
              Toutes les Formations
            </button>
            <div className="pl-4 space-y-1 mt-1 border-l-2 border-violet-100 ml-4">
              {FORMATIONS.map(pole => (
                <button
                  key={pole.id}
                  onClick={() => { setCurrentPage(`pole-${pole.id}`); setIsMenuOpen(false); }}
                  className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium ${currentPage === `pole-${pole.id}` ? 'text-[#7C3AED] bg-violet-50' : 'text-gray-600'}`}
                >
                  {pole.title}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => { setCurrentPage('about'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'about' ? 'bg-violet-50 text-[#7C3AED]' : 'text-[#032b5f]'}`}
          >
            À Propos
          </button>
          <button
            onClick={() => { setCurrentPage('contact'); setIsMenuOpen(false); }}
            className={`block w-full text-left px-4 py-3 rounded-xl text-base font-bold uppercase tracking-wider ${currentPage === 'contact' ? 'bg-violet-50 text-[#7C3AED]' : 'text-[#032b5f]'}`}
          >
            Contact & Inscription
          </button>
        </div>
      </div>
    </nav>
  );
};

const Home = ({ setCurrentPage }) => (
  <div className="animate-fade-in">
    <HeroSlider setCurrentPage={setCurrentPage} />

    {/* Galerie Visuelle Dynamique (Images entières avec descriptions) */}
    <div className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Immersion & Savoir-faire</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>L'excellence en images</h2>
          <div className="w-24 h-1.5 bg-amber-400 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-20">
          {/* Item 1 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="rounded-2xl shadow-xl bg-slate-50 p-4 border border-gray-100 flex items-center justify-center">
              <img 
                src="https://fr.wfp.org/sites/default/files/styles/max_width_600/public/images/news/WF11009093%2020240324_FRA_Paris_Chef-Abegan_WFP_Evelyn-Fey.jpg?itok=61x5UbH4" 
                alt="Gastronomie et Cuisine" 
                className="w-full h-auto max-h-[450px] object-contain rounded-xl shadow-md hover:scale-[1.01] transition-transform duration-500" 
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
            <div className="order-1 md:order-2 rounded-2xl shadow-xl bg-slate-50 p-4 border border-gray-100 flex items-center justify-center">
              <img 
                src="https://i.pinimg.com/1200x/f9/3a/c5/f93ac500c40ce5d24fb3bc389ebe1776.jpg" 
                alt="Service Hôtelier" 
                className="w-full h-auto max-h-[450px] object-contain rounded-xl shadow-md hover:scale-[1.01] transition-transform duration-500" 
              />
            </div>
          </div>

          {/* Item 3 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="rounded-2xl shadow-xl bg-slate-50 p-4 border border-gray-100 flex items-center justify-center">
              <img 
                src="https://i.pinimg.com/1200x/37/14/2c/37142cf514329a7d18e203f4489e3364.jpg" 
                alt="Management et Administration" 
                className="w-full h-auto max-h-[450px] object-contain rounded-xl shadow-md hover:scale-[1.01] transition-transform duration-500" 
              />
            </div>
            <div>
              <span className="bg-violet-100 text-[#7C3AED] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">Management & Stratégie</span>
              <h3 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-4" style={{ fontFamily: "'Butler', serif" }}>Former les futurs gestionnaires d'établissements</h3>
              <p className="text-gray-600 leading-relaxed text-base md:text-lg mb-6">
                Au-delà de la technique pure, VOOMNET forme les managers de demain capables de piloter la rentabilité, d'optimiser les plannings, d'assurer le management d'équipes et de garantir la performance globale d'un hôtel ou d'un restaurant haut de gamme.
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
            <div className="order-1 md:order-2 rounded-2xl shadow-xl bg-slate-50 p-4 border border-gray-100 flex items-center justify-center">
              <img 
                src="https://fr.wfp.org/sites/default/files/styles/max_width_600/public/images/news/WF11009093%2020240324_FRA_Paris_Chef-Abegan_WFP_Evelyn-Fey.jpg?itok=61x5UbH4" 
                alt="Chef en action et standards internationaux" 
                className="w-full h-auto max-h-[450px] object-contain rounded-xl shadow-md hover:scale-[1.01] transition-transform duration-500" 
              />
            </div>
          </div>

          {/* Item 5 */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="rounded-2xl shadow-xl bg-slate-50 p-4 border border-gray-100 flex items-center justify-center">
              <img 
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqM0oga6Pi2GIRO3rzsrXzB0shGc-GXMXHDtvMvMwSgwU0zURyQ7iBG40&s=10" 
                alt="Formation Pratique et Pédagogie d'Excellence" 
                className="w-full h-auto max-h-[450px] object-contain rounded-xl shadow-md hover:scale-[1.01] transition-transform duration-500" 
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

    {/* Chiffres Clés */}
    <div className="py-16 bg-[#032b5f] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-amber-400 mb-2">5</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Pôles d'expertise</div>
          </div>
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-amber-400 mb-2">2</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Certifications internationales</div>
          </div>
          <div className="p-4 border-r border-white/10 last:border-0">
            <div className="text-4xl md:text-6xl font-black text-amber-400 mb-2">50+</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Hôtels Partenaires</div>
          </div>
          <div className="p-4">
            <div className="text-4xl md:text-6xl font-black text-amber-400 mb-2">6</div>
            <div className="font-bold text-xs md:text-sm text-gray-300 uppercase tracking-wider">Mois de stage garantis</div>
          </div>
        </div>
      </div>
    </div>

    {/* Aperçu des 5 Pôles */}
    <div className="bg-slate-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-[#7C3AED] font-bold tracking-wider uppercase text-sm mb-2 block">Nos formations</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Découvrez nos 5 pôles d'excellence</h2>
          <div className="w-24 h-1.5 bg-amber-400 mx-auto rounded-full"></div>
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {FORMATIONS.map((pole) => (
            <div 
              key={pole.id} 
              onClick={() => setCurrentPage(`pole-${pole.id}`)}
              className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden group cursor-pointer flex flex-col transform hover:-translate-y-2 border border-gray-100"
            >
              <div className="h-52 overflow-hidden relative">
                <div className="absolute inset-0 bg-[#032b5f]/30 group-hover:bg-[#032b5f]/10 transition-colors z-10"></div>
                <img src={pole.image} alt={pole.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute bottom-4 right-4 z-20 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-[#7C3AED]">
                  {pole.icon}
                </div>
              </div>
              
              <div className="p-8 flex-grow flex flex-col">
                <h3 className="text-xl font-bold text-[#032b5f] mb-3 group-hover:text-[#7C3AED] transition-colors" style={{ fontFamily: "'Butler', serif" }}>{pole.title}</h3>
                <p className="text-gray-500 text-sm mb-6 flex-grow leading-relaxed">{pole.description}</p>
                <div className="flex items-center text-[#7C3AED] font-bold uppercase tracking-wider text-xs group-hover:translate-x-1 transition-transform">
                  Explorer le pôle <ChevronRight className="w-4 h-4 ml-1" />
                </div>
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
          <div className="w-24 h-1.5 bg-amber-400 mx-auto rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              quote: "VOOMNET m'a donné bien plus qu'un diplôme. J'ai acquis des compétences concrètes et une vraie confiance en moi. Aujourd'hui, je suis en poste dans un hôtel 5 étoiles.",
              name: "Mariam Diallo",
              role: "Chef de Partie"
            },
            {
              quote: "La qualité des formateurs et la dimension pratique des programmes m'ont permis de franchir un cap majeur dans ma carrière de réceptionniste.",
              name: "Kouamé Aka",
              role: "Chef de Réception"
            },
            {
              quote: "L'immersion en hôtellerie est une expérience unique. On apprend directement sur le terrain avec des professionnels exigeants. Je recommande à 100%.",
              name: "Awa Soro",
              role: "Directrice de Restaurant"
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-50 p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                <div className="flex text-amber-400 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 italic mb-6 leading-relaxed">"{item.quote}"</p>
              </div>
              <div className="border-t border-gray-200 pt-4">
                <div className="font-bold text-[#032b5f]" style={{ fontFamily: "'Butler', serif" }}>{item.name}</div>
                <div className="text-xs text-[#7C3AED] font-bold uppercase tracking-wider">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const Formations = ({ setCurrentPage }) => (
  <div className="animate-fade-in bg-slate-50 pb-20">
    <div className="bg-[#032b5f] text-white py-24 px-4 text-center">
      <h1 className="text-4xl md:text-6xl font-extrabold mb-4" style={{ fontFamily: "'Butler', serif" }}>Nos Pôles de Formation</h1>
      <div className="w-24 h-1.5 bg-amber-400 mx-auto mb-6 rounded-full"></div>
      <p className="text-gray-300 max-w-2xl mx-auto text-lg leading-relaxed">
        Choisissez votre voie parmi nos 5 pôles spécialisés pour bâtir une carrière d'exception.
      </p>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {FORMATIONS.map(pole => (
          <div 
            key={pole.id}
            onClick={() => setCurrentPage(`pole-${pole.id}`)}
            className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all overflow-hidden border border-gray-100 flex flex-col cursor-pointer group"
          >
            <div className="h-56 relative overflow-hidden">
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors z-10"></div>
              <img src={pole.image} alt={pole.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute bottom-4 right-4 z-20 w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#7C3AED] shadow-md">
                {pole.icon}
              </div>
            </div>
            <div className="p-8 flex-grow flex flex-col">
              <h3 className="text-2xl font-bold text-[#032b5f] mb-3 group-hover:text-[#7C3AED] transition-colors" style={{ fontFamily: "'Butler', serif" }}>{pole.title}</h3>
              <p className="text-gray-600 mb-6 flex-grow leading-relaxed">{pole.description}</p>
              <div className="inline-flex items-center font-bold text-[#7C3AED] group-hover:translate-x-1 transition-transform uppercase text-xs tracking-wider">
                Découvrir les métiers <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PolePage = ({ pole, setCurrentPage }) => (
  <div className="animate-fade-in bg-slate-50 pb-20">
    <div className="bg-[#032b5f] text-white py-24 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: `url('${pole.image}')` }}></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <button 
          onClick={() => setCurrentPage('formations')}
          className="inline-flex items-center text-white hover:text-amber-400 transition-colors mb-6 text-sm font-bold uppercase tracking-wider bg-black/30 px-4 py-2 rounded-full backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Retour aux pôles
        </button>
        <h1 className="text-4xl md:text-6xl font-extrabold mb-4" style={{ fontFamily: "'Butler', serif" }}>{pole.title}</h1>
        <p className="text-lg md:text-xl text-gray-200 max-w-3xl leading-relaxed">{pole.longDescription}</p>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h2 className="text-2xl md:text-4xl font-extrabold text-[#032b5f] mb-8" style={{ fontFamily: "'Butler', serif" }}>
        Formations & Métiers de ce Pôle
      </h2>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {pole.roles.map((metier) => (
          <div 
            key={metier.id}
            onClick={() => setCurrentPage(`metier-${metier.id}`)}
            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all border border-gray-100 overflow-hidden cursor-pointer group flex flex-col"
          >
            <div className="h-52 overflow-hidden relative">
              <img src={metier.image} alt={metier.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-8 flex-grow flex flex-col">
              <h3 className="text-xl font-bold text-[#032b5f] mb-3 group-hover:text-[#7C3AED] transition-colors" style={{ fontFamily: "'Butler', serif" }}>{metier.title}</h3>
              <p className="text-gray-600 text-sm mb-6 flex-grow leading-relaxed">{metier.shortDesc}</p>
              <div className="flex items-center text-xs font-bold text-[#7C3AED] uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                Voir le programme <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const MetierPage = ({ metier, pole, setCurrentPage }) => (
  <div className="animate-fade-in bg-slate-50 pb-20">
    <div className="relative bg-[#032b5f] text-white min-h-[50vh] md:min-h-[60vh] flex flex-col justify-center">
      <div className="absolute inset-0 bg-gradient-to-r from-[#032b5f] via-[#032b5f]/90 to-transparent z-10"></div>
      <div 
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{ backgroundImage: `url('${metier.image}')` }}
      ></div>

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16">
        <button 
          onClick={() => setCurrentPage(`pole-${pole.id}`)}
          className="inline-flex items-center text-white hover:text-amber-400 transition-colors mb-6 text-sm font-bold uppercase tracking-wider bg-black/30 px-4 py-2 rounded-full backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Retour au {pole.title}
        </button>
        
        <div className="max-w-2xl">
          <span className="bg-amber-400 text-slate-900 font-bold px-3 py-1 rounded-md text-xs uppercase tracking-widest mb-4 inline-block">
            Formation Professionnelle
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold mb-6 leading-tight" style={{ fontFamily: "'Butler', serif" }}>{metier.title}</h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
            {metier.shortDesc}
          </p>
          
          <button 
            onClick={() => setCurrentPage('contact')}
            className="bg-[#7C3AED] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#6b21a8] transition-colors uppercase text-sm tracking-wider flex items-center shadow-xl"
          >
            Postuler pour cette formation
            <ChevronRight className="ml-2 w-5 h-5" />
          </button>
        </div>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl md:text-3xl font-bold text-[#032b5f] mb-6 flex items-center font-serif">
              <BookOpen className="w-7 h-7 text-[#7C3AED] mr-3" />
              Description du Métier & Objectifs
            </h2>
            <p className="text-gray-700 text-lg leading-relaxed mb-6">
              {metier.longDesc}
            </p>
            {metier.modules && (
              <div className="mb-6 bg-violet-50 p-6 rounded-xl border border-violet-100">
                <h4 className="font-bold text-[#032b5f] mb-4 text-lg font-serif">Programme de la formation :</h4>
                <ul className="space-y-4">
                  {metier.modules.map((mod, i) => (
                    typeof mod === 'string' ? (
                      <li key={i} className="flex items-start">
                        <ChevronRight className="w-5 h-5 text-[#7C3AED] mr-3 shrink-0 mt-0.5" />
                        <span className="text-gray-700 font-medium">{mod}</span>
                      </li>
                    ) : (
                      <li key={i} className="bg-white p-5 rounded-xl shadow-sm border border-violet-100 flex flex-col">
                        <div className="font-bold text-[#032b5f] mb-3 text-base md:text-lg flex items-start">
                          <ChevronRight className="w-5 h-5 text-amber-500 mr-2 shrink-0 mt-0.5" />
                          {mod.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 md:ml-7">
                          <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-md text-xs md:text-sm font-bold border border-amber-200">
                            ⏳ Durée : {mod.duration}
                          </span>
                          <span className="bg-violet-100 text-[#7C3AED] px-3 py-1 rounded-md text-xs md:text-sm font-bold border border-violet-200">
                            📅 {mod.days}
                          </span>
                          <span className="text-gray-500 text-xs md:text-sm font-medium bg-gray-50 px-3 py-1 rounded-md border border-gray-200">
                            ⚙️ Org. : {mod.organization}
                          </span>
                        </div>
                      </li>
                    )
                  ))}
                </ul>
              </div>
            )}
            <p className="text-gray-700 text-lg leading-relaxed">
              En intégrant cette formation spécialisée chez VOOMNET, vous serez plongé(e) dans les standards réels de l'hôtellerie de luxe pour être immédiatement opérationnel(le).
            </p>
          </section>

          <section className="bg-[#032b5f] text-white p-8 md:p-10 rounded-2xl shadow-xl relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center" style={{ fontFamily: "'Butler', serif" }}>
              <Award className="w-7 h-7 text-amber-400 mr-3" />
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
                  <CheckCircle2 className="w-6 h-6 text-amber-400 mr-3 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-100 text-lg">{avantage}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 sticky top-28">
            <h3 className="text-lg font-bold text-[#032b5f] mb-6 uppercase tracking-wider border-b pb-4" style={{ fontFamily: "'Butler', serif" }}>
              Informations Pratiques
            </h3>
            
            <div className="space-y-6">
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
  </div>
);

const About = () => (
  <div className="animate-fade-in bg-white pb-20">
    <div className="bg-[#032b5f] text-white py-24 px-4 text-center">
      <h1 className="text-4xl md:text-6xl font-extrabold mb-4" style={{ fontFamily: "'Butler', serif" }}>À Propos de VOOMNET</h1>
      <div className="w-24 h-1.5 bg-amber-400 mx-auto mb-6 rounded-full"></div>
      <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
        L'excellence éducative au service de votre avenir dans l'hôtellerie de luxe.
      </p>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#032b5f] mb-6" style={{ fontFamily: "'Butler', serif" }}>Notre Vision & Mission</h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-6">
            Chez <strong>VOOMNET FORMATION</strong>, notre mission est de structurer et d'élever les standards de l'insertion professionnelle dans le secteur de l'Hôtellerie et de la Restauration en Afrique et à l'international.
          </p>
          <p className="text-gray-600 text-lg leading-relaxed mb-6">
            Nous croyons fermement que la théorie rigoureuse doit s'accompagner d'une pratique de terrain irréprochable au sein des plus grands établissements.
          </p>
          <div className="flex items-center gap-4 text-[#032b5f] font-bold">
            <ShieldCheck className="w-8 h-8 text-[#7C3AED]" />
            <span>Double Certification Internationale Garantie</span>
          </div>
        </div>
        <div>
          <img src="https://images.unsplash.com/photo-1578507005111-7eb92ba4694b?ixlib=rb-4.0.3" alt="École" className="rounded-2xl shadow-2xl w-full object-cover" />
        </div>
      </div>
    </div>
  </div>
);

const Contact = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Votre formulaire d'inscription a été soumis avec succès. Notre équipe vous contactera rapidement.");
  };

  return (
    <div className="animate-fade-in bg-slate-50 pb-20">
      <div className="bg-[#032b5f] text-white py-24 px-4 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold mb-4" style={{ fontFamily: "'Butler', serif" }}>Dossier d'Inscription</h1>
        <div className="w-24 h-1.5 bg-amber-400 mx-auto mb-6 rounded-full"></div>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto">
          FORMULAIRE OFFICIEL – FORMATION HÔTELLERIE & RESTAURATION
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1 space-y-8">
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
                <Award className="w-6 h-6 text-amber-400 mr-3" />
                Pièces à Joindre au Dossier
              </h3>
              <ul className="space-y-3 text-sm text-gray-200">
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-amber-400 mr-2 shrink-0" /> 2 photos d'identité récentes</li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-amber-400 mr-2 shrink-0" /> 1 copie de la pièce d'identité</li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-amber-400 mr-2 shrink-0" /> 1 copie du dernier diplôme</li>
                <li className="flex items-start"><CheckCircle2 className="w-5 h-5 text-amber-400 mr-2 shrink-0" /> 1 extrait de naissance original</li>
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
                      <input type="text" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Nom" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Prénom(s)</label>
                      <input type="text" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Prénoms" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Date de naissance</label>
                      <input type="date" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Lieu de naissance</label>
                      <input type="text" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Lieu" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Nationalité</label>
                      <input type="text" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Nationalité" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Sexe</label>
                      <div className="flex gap-6 mt-3">
                        <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="sexe" value="M" required className="text-[#7C3AED]" /> Masculin</label>
                        <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="sexe" value="F" required className="text-[#7C3AED]" /> Féminin</label>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. Coordonnées de Contact */}
                <section>
                  <h3 className="text-base font-bold text-[#032b5f] mb-4 bg-violet-50 p-3 rounded-xl border-l-4 border-[#7C3AED]">2. Coordonnées de Contact</h3>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Adresse résidentielle</label>
                      <input type="text" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Adresse" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Ville / Commune</label>
                      <input type="text" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Ville" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Adresse e-mail</label>
                      <input type="email" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="Email" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Numéro de téléphone principal</label>
                      <input type="tel" required className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="+225..." />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Numéro de téléphone secondaire</label>
                      <input type="tel" className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none" placeholder="+225..." />
                    </div>
                  </div>
                </section>

                {/* 3. Choix de la Spécialisation */}
                <section>
                  <h3 className="text-base font-bold text-[#032b5f] mb-4 bg-violet-50 p-3 rounded-xl border-l-4 border-[#7C3AED]">3. Choix de la Spécialisation</h3>
                  <div className="space-y-3">
                    {FORMATIONS.map((pole) => (
                      <label key={pole.id} className="flex items-center p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                        <input type="radio" name="specialisation" value={pole.id} required className="w-5 h-5 text-[#7C3AED]" />
                        <span className="ml-4 font-bold text-gray-700">{pole.title}</span>
                      </label>
                    ))}
                  </div>
                </section>

                <button 
                  type="submit" 
                  className="w-full bg-[#7C3AED] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#6b21a8] transition-all uppercase tracking-wider shadow-xl"
                >
                  Soumettre ma candidature
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Footer = () => (
  <footer className="bg-[#021d42] text-gray-400 py-16 border-t-4 border-[#7C3AED]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-12">
        <div>
          <div className="mb-6 flex items-center bg-white p-2.5 rounded-xl inline-flex shadow-md">
            <img 
              src="https://lh3.googleusercontent.com/TREDi3TKWMk5HFkDMZ2UObQoNVaixSCxRbhgLdijMvMEUXmEwgPeG0knFkAH3DBbErhieNNTHwdMoeDZ=w1904" 
              alt="Logo VOOMNET Formation" 
              className="h-10 w-auto object-contain"
            />
            <span className="ml-2 text-lg font-black uppercase text-[#032b5f]" style={{ fontFamily: "'Butler', serif" }}>
              Voomnet <span className="text-[#7C3AED]">Formation</span>
            </span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            L'excellence de la formation en Hôtellerie et Restauration. Double diplomation internationale et insertion garantie.
          </p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm" style={{ fontFamily: "'Butler', serif" }}>Liens Rapides</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white transition-colors">Accueil</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Formations</a></li>
            <li><a href="#" className="hover:text-white transition-colors">À Propos</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm" style={{ fontFamily: "'Butler', serif" }}>Contact</h4>
          <p className="text-sm text-gray-400 mb-2">Cocody Angré, Abidjan, Côte d'Ivoire</p>
          <p className="text-sm text-gray-400 font-bold">+225 05 01 69 02 02</p>
        </div>
      </div>
      <div className="mt-16 pt-8 border-t border-slate-800 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} VOOMNET FORMATION. Tous droits réservés.
      </div>
    </div>
  </footer>
);

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const renderPage = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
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

      if (foundMetier) return <MetierPage metier={foundMetier} pole={parentPole} setCurrentPage={setCurrentPage} />;
    }

    switch (currentPage) {
      case 'home': return <Home setCurrentPage={setCurrentPage} />;
      case 'formations': return <Formations setCurrentPage={setCurrentPage} />;
      case 'about': return <About />;
      case 'contact': return <Contact />;
      default: return <Home setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-[#7C3AED] selection:text-white flex flex-col overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap');
        .font-serif, h1, h2, h3, h4 {
          font-family: 'Playfair Display', serif !important;
        }
      `}</style>

      <Navigation 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
      />
      
      <main className="flex-grow pt-20 md:pt-24">
        {renderPage()}
      </main>
      
      <Footer />
      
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
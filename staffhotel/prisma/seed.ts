/* Données de démonstration — noms d'établissements fictifs, quartiers réels d'Abidjan.
   Lancer : npm run db:seed   (ou npm run db:reset pour tout réinitialiser) */
import {
  PrismaClient,
  type Disponibilite,
  type NiveauExperience,
  type StatutPipeline,
  type StatutProposition,
  type TypeContrat,
  type TypeEtablissement,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { calculerCompletion } from "../src/lib/completion";

const prisma = new PrismaClient();
const STOCKAGE = path.resolve(process.env.STOCKAGE_DIR ?? "./stockage-local");

/** Écrit un petit PDF factice pour que les documents de démo s'ouvrent. */
async function pdfDemo(cle: string, titre: string) {
  const texte = titre.replace(/[()\\]/g, "");
  const flux = `BT /F1 18 Tf 72 720 Td (${texte}) Tj 0 -28 Td /F1 11 Tf (Document de demonstration - TalentHotel CI) Tj ET`;
  const objets = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${flux.length} >>\nstream\n${flux}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objets.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  pdf += `trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const fichier = path.join(STOCKAGE, cle);
  await mkdir(path.dirname(fichier), { recursive: true });
  await writeFile(fichier, pdf);
}
const MOT_DE_PASSE = "Demo2025!";
const jour = 86_400_000;
const ilYa = (j: number, h = 10) => new Date(Date.now() - j * jour + (h - 10) * 3_600_000);
const dans = (j: number, h = 10) => ilYa(-j, h);
/** Date à heure ronde (Abidjan = UTC), pour des entretiens réalistes. */
const aHeure = (d: Date, h: number) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, 0));

const PIPELINE: StatutPipeline[] = [
  "DEMANDE_RECUE",
  "VALIDEE",
  "RECHERCHE_EN_COURS",
  "CANDIDATS_PROPOSES",
  "ENTRETIEN_PLANIFIE",
  "ENTRETIEN_EFFECTUE",
  "OFFRE_FAITE",
  "PLACEMENT_CONFIRME",
  "PERIODE_ESSAI",
  "PLACEMENT_DEFINITIF",
  "CLOTURE",
];

async function vider() {
  // ordre inverse des dépendances
  await prisma.$transaction([
    prisma.journalActivite.deleteMany(),
    prisma.noteInterne.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.historiqueStatut.deleteMany(),
    prisma.facture.deleteMany(),
    prisma.placement.deleteMany(),
    prisma.entretien.deleteMany(),
    prisma.proposition.deleteMany(),
    prisma.candidature.deleteMany(),
    prisma.demandePersonnel.deleteMany(),
    prisma.document.deleteMany(),
    prisma.formation.deleteMany(),
    prisma.experience.deleteMany(),
    prisma.candidat.deleteMany(),
    prisma.employeur.deleteMany(),
    prisma.conseiller.deleteMany(),
    prisma.codeVerification.deleteMany(),
    prisma.user.deleteMany(),
    prisma.quartier.deleteMany(),
    prisma.ville.deleteMany(),
    prisma.metier.deleteMany(),
  ]);
}

async function main() {
  await vider();
  const hash = await bcrypt.hash(MOT_DE_PASSE, 10);

  // ── Référentiels ───────────────────────────────────────────
  const metiersData = [
    ["serveur", "Serveur(se)", "Accueil des clients, prise de commande et service en salle ou en room service.", "UtensilsCrossed"],
    ["cuisinier", "Cuisinier(ère)", "Préparation des plats, mise en place et respect des normes d'hygiène HACCP.", "ChefHat"],
    ["receptionniste", "Réceptionniste", "Accueil, check-in / check-out, gestion des réservations et de la caisse.", "ConciergeBell"],
    ["femme-de-chambre", "Femme / valet de chambre", "Entretien des chambres et des parties communes selon les standards de l'établissement.", "BedDouble"],
    ["gouvernante", "Gouvernante", "Encadrement de l'équipe des étages, contrôle qualité des chambres et gestion du linge.", "ClipboardCheck"],
    ["barman", "Barman / Barmaid", "Préparation des cocktails et boissons, tenue du bar et gestion des stocks.", "Martini"],
    ["commis-de-cuisine", "Commis de cuisine", "Assistance du chef : épluchage, découpe, mise en place et plonge.", "Soup"],
    ["patissier", "Pâtissier(ère)", "Desserts à l'assiette, viennoiseries et buffets sucrés.", "CakeSlice"],
    ["maitre-d-hotel", "Maître d'hôtel", "Organisation du service en salle, accueil VIP et encadrement des serveurs.", "Crown"],
    ["bagagiste-voiturier", "Bagagiste / voiturier", "Accueil à l'entrée, prise en charge des bagages et des véhicules.", "Luggage"],
  ] as const;
  const metiers: Record<string, string> = {};
  for (const [i, [slug, libelle, description, icone]] of metiersData.entries()) {
    const m = await prisma.metier.create({ data: { slug, libelle, description, icone, ordre: i } });
    metiers[slug] = m.id;
  }

  const villesData: Record<string, string[]> = {
    Abidjan: ["Plateau", "Cocody", "Riviera", "Deux-Plateaux", "Marcory", "Zone 4", "Treichville", "Koumassi", "Port-Bouët", "Yopougon", "Adjamé", "Abobo", "Bingerville"],
    "Grand-Bassam": ["Quartier France", "Mockeyville"],
    Assinie: ["Assinie-Mafia"],
    Yamoussoukro: ["Habitat", "Morofé"],
    "San-Pédro": ["Balmer", "Bardot"],
  };
  const villes: Record<string, string> = {};
  const quartiers: Record<string, string> = {};
  let ordre = 0;
  for (const [nom, qs] of Object.entries(villesData)) {
    const v = await prisma.ville.create({ data: { nom, ordre: ordre++ } });
    villes[nom] = v.id;
    for (const q of qs) {
      const qq = await prisma.quartier.create({ data: { nom: q, villeId: v.id } });
      quartiers[q] = qq.id;
    }
  }

  // ── Agence ─────────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      role: "ADMIN",
      email: "admin@talenthotel.ci",
      telephone: "+2250701010101",
      motDePasseHash: hash,
      statut: "ACTIF",
      emailVerifie: new Date(),
      conseiller: { create: { nom: "Kouadio", prenom: "Raïssa" } },
    },
  });
  const conseiller1 = await prisma.user.create({
    data: {
      role: "CONSEILLER",
      email: "conseiller@talenthotel.ci",
      telephone: "+2250702020202",
      motDePasseHash: hash,
      statut: "ACTIF",
      emailVerifie: new Date(),
      conseiller: { create: { nom: "Diallo", prenom: "Moussa" } },
    },
  });
  const conseiller2 = await prisma.user.create({
    data: {
      role: "CONSEILLER",
      email: "esther.yao@talenthotel.ci",
      telephone: "+2250703030303",
      motDePasseHash: hash,
      statut: "ACTIF",
      conseiller: { create: { nom: "Yao", prenom: "Esther" } },
    },
  });
  const conseillers = [conseiller1.id, conseiller2.id, admin.id];

  // ── Employeurs (fictifs) ───────────────────────────────────
  type E = [string, TypeEtablissement, string, string, string, string, boolean, string?];
  const employeursData: E[] = [
    ["Hôtel Lagune Plateau", "HOTEL", "Plateau", "Bd de la République", "Mme Aké Prisca", "employeur@talenthotel.ci", true],
    ["Hôtel Les Cocotiers", "HOTEL", "Cocody", "Bd Latrille", "M. Gnagne Serge", "rh@lescocotiers.ci", true],
    ["Résidence La Rose", "RESIDENCE_HOTELIERE", "Deux-Plateaux", "Rue des Jardins", "Mme Konan Adèle", "direction@residencelarose.ci", true],
    ["Restaurant Le Safran", "RESTAURANT", "Zone 4", "Rue du Dr Blanchard", "M. Ehui Patrick", "contact@lesafran.ci", true],
    ["Traiteur Délices d'Afrique", "TRAITEUR", "Marcory", "Rue Pierre et Marie Curie", "Mme Tanoh Viviane", "delicesdafrique@traiteur.ci", true],
    ["Restaurant Le Palmier", "RESTAURANT", "Riviera", "Riviera 3, carrefour M'Badon", "M. Sangaré Lamine", "lepalmier@resto.ci", true],
    ["Hôtel Azur Lagune", "HOTEL", "Marcory", "Bd VGE", "Mme Bléhoué Carine", "rh@azurlagune.ci", true],
    ["Lounge L'Escale", "BAR_LOUNGE", "Treichville", "Av. 16", "M. Doumbia Karim", "escale@lounge.ci", true],
    ["Hôtel Bassam Plage", "HOTEL", "Quartier France", "Rue du Phare", "M. Amon Joël", "bassamplage@hotel.ci", true, "Grand-Bassam"],
    ["Restaurant Chez Tantie Bintou", "RESTAURANT", "Yopougon", "Yopougon Maroc", "Mme Cissé Bintou", "cheztantie@resto.ci", false],
    ["Événements Prestige CI", "EVENEMENTIEL", "Cocody", "Angré 8e tranche", "M. Kacou Fabrice", "prestige@events.ci", false],
  ];
  const employeurs: string[] = [];
  for (const [i, [nom, type, quartier, adresse, contact, email, valide, ville]] of employeursData.entries()) {
    const u = await prisma.user.create({
      data: {
        role: "EMPLOYEUR",
        email,
        telephone: `+22527${String(20210000 + i * 1111).slice(0, 8)}`,
        motDePasseHash: hash,
        statut: "ACTIF", // contact vérifié ; la validation employeur est portée par statutValidation
        emailVerifie: ilYa(60 - i),
        createdAt: ilYa(90 - i * 5),
        employeur: {
          create: {
            nomEtablissement: nom,
            type,
            adresse,
            villeId: villes[ville ?? "Abidjan"],
            quartierId: quartiers[quartier],
            contactNom: contact,
            contactFonction: type === "HOTEL" ? "Responsable RH" : "Gérant(e)",
            contactTelephone: `+22507${String(10203040 + i * 1357).slice(0, 8)}`,
            contactEmail: email,
            statutValidation: valide ? "VALIDE" : "EN_ATTENTE",
            valideAt: valide ? ilYa(80 - i * 5) : null,
            valideParId: valide ? admin.id : null,
            tauxCommission: type === "HOTEL" ? 50 : 40,
            description: `${nom} — établissement partenaire situé à ${quartier}.`,
            createdAt: ilYa(90 - i * 5),
          },
        },
      },
    });
    employeurs.push(u.id);
  }

  // ── Candidats ──────────────────────────────────────────────
  type C = {
    prenom: string;
    nom: string;
    sexe: "F" | "M";
    quartier: string;
    metiers: string[];
    niveau: NiveauExperience;
    dispo: Disponibilite;
    verif: "NON_VERIFIE" | "EN_COURS" | "VERIFIE";
    pretention: number;
    langues: string[];
    email?: string;
    complet?: boolean;
  };
  const candidatsData: C[] = [
    { prenom: "Awa", nom: "Koné", sexe: "F", quartier: "Cocody", metiers: ["serveur", "receptionniste"], niveau: "JUNIOR", dispo: "IMMEDIATE", verif: "VERIFIE", pretention: 130000, langues: ["Français", "Anglais", "Dioula"], email: "candidat@talenthotel.ci" },
    { prenom: "Mohamed", nom: "Diabaté", sexe: "M", quartier: "Marcory", metiers: ["cuisinier"], niveau: "CONFIRME", dispo: "SOUS_15_JOURS", verif: "EN_COURS", pretention: 200000, langues: ["Français", "Malinké"] },
    { prenom: "Sylvie", nom: "Bamba", sexe: "F", quartier: "Treichville", metiers: ["femme-de-chambre"], niveau: "CONFIRME", dispo: "IMMEDIATE", verif: "VERIFIE", pretention: 110000, langues: ["Français"] },
    { prenom: "Konan", nom: "Yao", sexe: "M", quartier: "Yopougon", metiers: ["serveur", "barman"], niveau: "JUNIOR", dispo: "IMMEDIATE", verif: "VERIFIE", pretention: 120000, langues: ["Français", "Baoulé"] },
    { prenom: "Aya", nom: "N'Guessan", sexe: "F", quartier: "Riviera", metiers: ["receptionniste"], niveau: "CONFIRME", dispo: "EN_POSTE", verif: "VERIFIE", pretention: 180000, langues: ["Français", "Anglais"] },
    { prenom: "Ibrahim", nom: "Ouattara", sexe: "M", quartier: "Abobo", metiers: ["commis-de-cuisine", "cuisinier"], niveau: "DEBUTANT", dispo: "IMMEDIATE", verif: "EN_COURS", pretention: 90000, langues: ["Français", "Dioula"] },
    { prenom: "Fatou", nom: "Coulibaly", sexe: "F", quartier: "Koumassi", metiers: ["femme-de-chambre", "gouvernante"], niveau: "EXPERT", dispo: "SOUS_1_MOIS", verif: "VERIFIE", pretention: 220000, langues: ["Français", "Sénoufo"] },
    { prenom: "Jean-Marc", nom: "Koffi", sexe: "M", quartier: "Deux-Plateaux", metiers: ["maitre-d-hotel", "serveur"], niveau: "EXPERT", dispo: "SOUS_15_JOURS", verif: "VERIFIE", pretention: 300000, langues: ["Français", "Anglais", "Espagnol"] },
    { prenom: "Salimata", nom: "Touré", sexe: "F", quartier: "Adjamé", metiers: ["patissier"], niveau: "CONFIRME", dispo: "IMMEDIATE", verif: "VERIFIE", pretention: 170000, langues: ["Français"] },
    { prenom: "Éric", nom: "Kouamé", sexe: "M", quartier: "Port-Bouët", metiers: ["bagagiste-voiturier"], niveau: "JUNIOR", dispo: "IMMEDIATE", verif: "NON_VERIFIE", pretention: 85000, langues: ["Français", "Anglais"], complet: false },
    { prenom: "Bernadette", nom: "Aka", sexe: "F", quartier: "Bingerville", metiers: ["gouvernante"], niveau: "EXPERT", dispo: "EN_POSTE", verif: "VERIFIE", pretention: 250000, langues: ["Français", "Attié"] },
    { prenom: "Seydou", nom: "Soro", sexe: "M", quartier: "Yopougon", metiers: ["cuisinier"], niveau: "EXPERT", dispo: "SOUS_1_MOIS", verif: "VERIFIE", pretention: 280000, langues: ["Français", "Sénoufo"] },
    { prenom: "Christelle", nom: "Dago", sexe: "F", quartier: "Marcory", metiers: ["barman", "serveur"], niveau: "JUNIOR", dispo: "IMMEDIATE", verif: "EN_COURS", pretention: 110000, langues: ["Français", "Anglais"] },
    { prenom: "Patrick", nom: "Zadi", sexe: "M", quartier: "Cocody", metiers: ["receptionniste", "bagagiste-voiturier"], niveau: "DEBUTANT", dispo: "IMMEDIATE", verif: "NON_VERIFIE", pretention: 100000, langues: ["Français", "Bété"], complet: false },
    { prenom: "Marie-Laure", nom: "Assi", sexe: "F", quartier: "Riviera", metiers: ["serveur"], niveau: "CONFIRME", dispo: "IMMEDIATE", verif: "VERIFIE", pretention: 140000, langues: ["Français", "Anglais"] },
    { prenom: "Aminata", nom: "Fofana", sexe: "F", quartier: "Treichville", metiers: ["commis-de-cuisine"], niveau: "DEBUTANT", dispo: "IMMEDIATE", verif: "EN_COURS", pretention: 80000, langues: ["Français", "Dioula"] },
    { prenom: "Hervé", nom: "Kra", sexe: "M", quartier: "Koumassi", metiers: ["serveur", "maitre-d-hotel"], niveau: "CONFIRME", dispo: "SOUS_15_JOURS", verif: "VERIFIE", pretention: 160000, langues: ["Français", "Anglais"] },
    { prenom: "Estelle", nom: "Brou", sexe: "F", quartier: "Plateau", metiers: ["receptionniste"], niveau: "JUNIOR", dispo: "IMMEDIATE", verif: "VERIFIE", pretention: 150000, langues: ["Français", "Anglais", "Allemand"] },
    { prenom: "Lassina", nom: "Sanogo", sexe: "M", quartier: "Abobo", metiers: ["femme-de-chambre"], niveau: "JUNIOR", dispo: "IMMEDIATE", verif: "NON_VERIFIE", pretention: 90000, langues: ["Français"], complet: false },
    { prenom: "Grâce", nom: "Ehouman", sexe: "F", quartier: "Deux-Plateaux", metiers: ["patissier", "cuisinier"], niveau: "JUNIOR", dispo: "IMMEDIATE", verif: "VERIFIE", pretention: 140000, langues: ["Français", "Anglais"] },
  ];
  const candidats: string[] = [];
  const etablissementsPasses = ["Hôtel du Golfe", "Maquis Le Baobab", "Restaurant La Terrasse", "Hôtel Palmeraie", "Résidence Les Flamboyants", "Café de la Lagune"];
  for (const [i, c] of candidatsData.entries()) {
    const complet = c.complet !== false;
    const tel = `+22505${String(55000000 + i * 101317).slice(0, 8)}`;
    const u = await prisma.user.create({
      data: {
        role: "CANDIDAT",
        email: c.email ?? `${c.prenom}.${c.nom}`.toLowerCase().normalize("NFD").replace(/[^a-z.]/g, "") + "@exemple.ci",
        telephone: tel,
        motDePasseHash: hash,
        statut: "ACTIF",
        telephoneVerifie: ilYa(40 - i),
        createdAt: ilYa(70 - i * 2),
        candidat: {
          create: {
            prenom: c.prenom,
            nom: c.nom,
            sexe: c.sexe,
            dateNaissance: new Date(1990 + (i % 12), i % 12, 1 + i),
            villeId: villes.Abidjan,
            quartierId: quartiers[c.quartier],
            metiers: { connect: c.metiers.map((s) => ({ id: metiers[s] })) },
            niveau: c.niveau,
            langues: c.langues,
            competences: complet ? ["Accueil client", "Travail en équipe", "Hygiène HACCP"].slice(0, 2 + (i % 2)) : [],
            disponibilite: c.dispo,
            typesContrat: i % 3 === 0 ? ["CDI", "CDD", "EXTRA"] : ["CDI", "CDD"],
            telephoneContact: tel,
            whatsapp: tel,
            pretentionSalariale: c.pretention,
            presentation: complet
              ? `${c.niveau === "DEBUTANT" ? "Motivé(e) et sérieux(se)" : "Professionnel(le) expérimenté(e)"}, je recherche un poste stable dans un établissement de qualité à Abidjan.`
              : null,
            etapeProfil: complet ? 6 : 2,
            tauxCompletion: 0, // recalculé en fin de seed
            statutVerification: c.verif,
            dateVerification: c.verif === "VERIFIE" ? ilYa(30 - (i % 20)) : null,
            verifieParId: c.verif === "VERIFIE" ? conseillers[i % 2] : null,
            createdAt: ilYa(70 - i * 2),
          },
        },
      },
    });
    candidats.push(u.id);

    if (complet) {
      await prisma.experience.create({
        data: {
          candidatId: u.id,
          metierId: metiers[c.metiers[0]],
          poste: metiersData.find((m) => m[0] === c.metiers[0])![1],
          etablissement: etablissementsPasses[i % etablissementsPasses.length],
          ville: "Abidjan",
          dateDebut: new Date(2019 + (i % 4), (i * 3) % 12, 1),
          dateFin: c.dispo === "EN_POSTE" ? null : new Date(2024, (i * 2) % 12, 28),
          description: "Service, mise en place et accueil de la clientèle.",
          referenceNom: "Responsable de salle",
          referenceTelephone: "+2250709090909",
          referenceVerifiee: c.verif === "VERIFIE",
        },
      });
      await prisma.formation.create({
        data: {
          candidatId: u.id,
          intitule: c.metiers.includes("cuisinier") || c.metiers.includes("patissier") ? "CAP Cuisine" : "BT Hôtellerie-Restauration",
          etablissement: "Lycée Professionnel Hôtelier de Bingerville",
          annee: 2015 + (i % 8),
        },
      });
      for (const type of ["CNI", "CV"] as const) {
        await prisma.document.create({
          data: {
            candidatId: u.id,
            type,
            nomFichier: `${type.toLowerCase()}-${c.nom.toLowerCase().replace(/[^a-z]/g, "")}.pdf`,
            fichierUrl: `candidats/${u.id}/documents/demo-${type.toLowerCase()}.pdf`,
            tailleOctets: 240_000,
            mimeType: "application/pdf",
            statutControle: c.verif === "VERIFIE" ? "VALIDE" : "A_CONTROLER",
            controleAt: c.verif === "VERIFIE" ? ilYa(30) : null,
          },
        });
        await pdfDemo(`candidats/${u.id}/documents/demo-${type.toLowerCase()}.pdf`, `${type === "CV" ? "CV" : "Piece d'identite"} - ${c.prenom} ${c.nom}`);
      }
    }
  }
  const [awa, mohamed, sylvie, konan, aya, ibrahim, fatou, jeanMarc, salimata, , bernadette, seydou, christelle, , marieLaure, , herve, estelle, , grace] = candidats;

  // ── Demandes de personnel ──────────────────────────────────
  type D = {
    emp: number;
    metier: string;
    intitule: string;
    nombre: number;
    contrat: TypeContrat;
    quartier: string;
    ville?: string;
    horaires: string;
    salaire: [number, number];
    avantages: string[];
    urgent?: boolean;
    statut: StatutPipeline;
    jours: number; // ancienneté
    publiee?: boolean;
    props?: [string, StatutProposition][];
  };
  const demandesData: D[] = [
    // Établissement de démo principal (employeur@talenthotel.ci)
    { emp: 0, metier: "serveur", intitule: "Serveur(se) restaurant gastronomique", nombre: 2, contrat: "CDI", quartier: "Plateau", horaires: "Service midi et soir, 6j/7", salaire: [120000, 140000], avantages: ["Repas", "Transport"], urgent: true, statut: "RECHERCHE_EN_COURS", jours: 1, publiee: true, props: [[konan, "PRESELECTIONNE"], [marieLaure, "PRESELECTIONNE"], [herve, "PRESELECTIONNE"], [christelle, "PRESELECTIONNE"]] },
    { emp: 0, metier: "cuisinier", intitule: "Cuisinier(ère) cuisine ivoirienne et internationale", nombre: 1, contrat: "CDI", quartier: "Plateau", horaires: "Brigade du soir 15h–23h", salaire: [170000, 200000], avantages: ["Repas", "Logement"], statut: "CANDIDATS_PROPOSES", jours: 4, publiee: true, props: [[mohamed, "PROPOSE"], [seydou, "ACCORDE"], [grace, "PROPOSE"], [ibrahim, "ECARTE_PAR_EMPLOYEUR"]] },
    { emp: 0, metier: "receptionniste", intitule: "Réceptionniste de nuit", nombre: 1, contrat: "CDI", quartier: "Plateau", horaires: "Nuit 22h–6h, 5j/7", salaire: [150000, 150000], avantages: ["Repas", "Transport", "Logement"], urgent: true, statut: "PLACEMENT_CONFIRME", jours: 12, publiee: true, props: [[estelle, "RETENU"], [aya, "ENTRETIEN_EFFECTUE"], [awa, "ACCORDE"]] },
    { emp: 0, metier: "femme-de-chambre", intitule: "Femmes de chambre (renfort saison)", nombre: 3, contrat: "CDD", quartier: "Plateau", horaires: "7h–15h, roulement week-end", salaire: [100000, 110000], avantages: ["Repas", "Uniforme"], statut: "DEMANDE_RECUE", jours: 0 },
    { emp: 0, metier: "barman", intitule: "Barman lounge rooftop", nombre: 1, contrat: "CDI", quartier: "Plateau", horaires: "18h–2h", salaire: [130000, 150000], avantages: ["Repas", "Transport", "Prime"], statut: "PLACEMENT_DEFINITIF", jours: 75, props: [[konan, "RETENU"]] },
    // Autres établissements
    { emp: 1, metier: "receptionniste", intitule: "Réceptionniste bilingue", nombre: 2, contrat: "CDI", quartier: "Cocody", horaires: "Matin / après-midi en rotation", salaire: [160000, 180000], avantages: ["Repas", "Transport"], statut: "DEMANDE_RECUE", jours: 0, publiee: false },
    { emp: 2, metier: "femme-de-chambre", intitule: "Femme de chambre", nombre: 2, contrat: "CDD", quartier: "Deux-Plateaux", horaires: "7h–15h", salaire: [100000, 110000], avantages: ["Repas", "Transport"], statut: "RECHERCHE_EN_COURS", jours: 2, publiee: true },
    { emp: 3, metier: "serveur", intitule: "Serveur(se)", nombre: 1, contrat: "CDD", quartier: "Zone 4", horaires: "Soir, 5j/7", salaire: [120000, 120000], avantages: ["Repas", "Transport"], statut: "ENTRETIEN_PLANIFIE", jours: 5, publiee: true, props: [[marieLaure, "ENTRETIEN_PLANIFIE"], [herve, "ACCORDE"]] },
    { emp: 4, metier: "cuisinier", intitule: "Cuisinier(ère) traiteur événementiel", nombre: 2, contrat: "CDI", quartier: "Marcory", horaires: "Selon événements, week-ends", salaire: [170000, 190000], avantages: ["Repas", "Logement"], statut: "CANDIDATS_PROPOSES", jours: 3, publiee: true, props: [[seydou, "PROPOSE"], [mohamed, "PROPOSE"]] },
    { emp: 5, metier: "serveur", intitule: "Serveurs (ouverture terrasse)", nombre: 3, contrat: "CDI", quartier: "Riviera", horaires: "Midi et soir", salaire: [110000, 125000], avantages: ["Repas"], urgent: true, statut: "DEMANDE_RECUE", jours: 1 },
    { emp: 6, metier: "gouvernante", intitule: "Gouvernante générale", nombre: 1, contrat: "CDI", quartier: "Marcory", horaires: "8h–17h", salaire: [250000, 300000], avantages: ["Repas", "Transport", "CNPS"], statut: "OFFRE_FAITE", jours: 9, props: [[bernadette, "OFFRE_FAITE"], [fatou, "ENTRETIEN_EFFECTUE"]] },
    { emp: 7, metier: "barman", intitule: "Barmaid", nombre: 1, contrat: "EXTRA", quartier: "Treichville", horaires: "Vendredi et samedi soir", salaire: [80000, 80000], avantages: ["Transport"], statut: "VALIDEE", jours: 2, publiee: true },
    { emp: 8, metier: "patissier", intitule: "Pâtissier(ère) petit-déjeuner et buffets", nombre: 1, contrat: "CDI", quartier: "Quartier France", ville: "Grand-Bassam", horaires: "5h–13h", salaire: [160000, 180000], avantages: ["Repas", "Logement"], statut: "PERIODE_ESSAI", jours: 40, props: [[salimata, "RETENU"]] },
    { emp: 2, metier: "maitre-d-hotel", intitule: "Maître d'hôtel", nombre: 1, contrat: "CDI", quartier: "Deux-Plateaux", horaires: "Soir", salaire: [280000, 320000], avantages: ["Repas", "Transport", "Prime"], statut: "CLOTURE", jours: 120, props: [[jeanMarc, "RETENU"]] },
    { emp: 1, metier: "femme-de-chambre", intitule: "Valet / femme de chambre", nombre: 2, contrat: "CDI", quartier: "Cocody", horaires: "7h–15h", salaire: [105000, 115000], avantages: ["Repas", "Transport"], statut: "ENTRETIEN_EFFECTUE", jours: 7, props: [[sylvie, "ENTRETIEN_EFFECTUE"], [fatou, "ACCORDE"]] },
  ];

  let num = 100;
  const ordreProposition: StatutProposition[] = ["PRESELECTIONNE", "PROPOSE", "ACCORDE", "ENTRETIEN_PLANIFIE", "ENTRETIEN_EFFECTUE", "OFFRE_FAITE", "RETENU"];
  for (const d of demandesData) {
    const creee = ilYa(d.jours, 9);
    const conseillerId = d.statut === "DEMANDE_RECUE" ? null : conseillers[num % 2];
    const idx = PIPELINE.indexOf(d.statut);
    const demande = await prisma.demandePersonnel.create({
      data: {
        reference: `DP-2025-${String(++num).padStart(4, "0")}`,
        employeurId: employeurs[d.emp],
        metierId: metiers[d.metier],
        intitule: d.intitule,
        nombrePostes: d.nombre,
        contrat: d.contrat,
        villeId: villes[d.ville ?? "Abidjan"],
        quartierId: quartiers[d.quartier],
        horaires: d.horaires,
        salaireMin: d.salaire[0],
        salaireMax: d.salaire[1],
        avantages: d.avantages,
        description: `${employeursData[d.emp][0]} recherche ${d.nombre > 1 ? `${d.nombre} profils` : "un profil"} pour le poste de ${d.intitule.toLowerCase()}. Rejoignez une équipe dynamique dans un établissement reconnu.`,
        profilRecherche: "Expérience similaire appréciée, présentation soignée, ponctualité et sens du service.",
        dateDebutSouhaitee: dans(10),
        urgence: d.urgent ? "URGENTE" : "NORMALE",
        statut: d.statut,
        statutChangeAt: ilYa(Math.max(0, d.jours - idx)),
        publiee: d.publiee ?? false,
        publieeAt: d.publiee ? creee : null,
        conseillerId,
        createdAt: creee,
      },
    });

    // Historique : une ligne par étape franchie
    for (let k = 0; k <= idx; k++) {
      const quand = new Date(creee.getTime() + (k * (Date.now() - creee.getTime())) / (idx + 1));
      await prisma.historiqueStatut.create({
        data: {
          entite: "DEMANDE",
          demandeId: demande.id,
          ancienStatut: k === 0 ? null : PIPELINE[k - 1],
          nouveauStatut: PIPELINE[k],
          auteurId: k === 0 ? employeurs[d.emp] : (conseillerId ?? admin.id),
          createdAt: quand,
        },
      });
    }

    for (const [candidatId, statut] of d.props ?? []) {
      const accorde = ordreProposition.indexOf(statut) >= 2;
      const prop = await prisma.proposition.create({
        data: {
          demandeId: demande.id,
          candidatId,
          conseillerId: conseillerId ?? admin.id,
          statut,
          accordeAt: accorde ? ilYa(Math.max(0, d.jours - 2)) : null,
          accordeParId: accorde ? (conseillerId ?? admin.id) : null,
          motifEcart: statut === "ECARTE_PAR_EMPLOYEUR" ? "Expérience insuffisante pour le poste." : null,
          date: ilYa(Math.max(0, d.jours - 1)),
        },
      });
      await prisma.historiqueStatut.create({
        data: { entite: "PROPOSITION", propositionId: prop.id, nouveauStatut: statut, auteurId: conseillerId ?? admin.id, createdAt: ilYa(Math.max(0, d.jours - 1)) },
      });
      if (["ENTRETIEN_PLANIFIE", "ENTRETIEN_EFFECTUE", "OFFRE_FAITE", "RETENU"].includes(statut)) {
        await prisma.entretien.create({
          data: {
            propositionId: prop.id,
            date: statut === "ENTRETIEN_PLANIFIE" ? aHeure(dans(1), 10) : aHeure(ilYa(Math.max(1, d.jours - 3)), 11),
            lieu: `${employeursData[d.emp][0]}, ${d.quartier}`,
            modalite: d.metier === "cuisinier" || d.metier === "patissier" ? "Essai en cuisine" : "Sur place",
            resultat: statut === "ENTRETIEN_PLANIFIE" ? "EN_ATTENTE" : "FAVORABLE",
          },
        });
      }
      if (statut === "RETENU") {
        const salaire = d.salaire[1];
        const statutPlacement = d.statut === "PLACEMENT_CONFIRME" ? "CONFIRME" : d.statut === "PERIODE_ESSAI" ? "PERIODE_ESSAI" : "DEFINITIF";
        const placement = await prisma.placement.create({
          data: {
            propositionId: prop.id,
            dateDebut: d.statut === "PLACEMENT_CONFIRME" ? dans(3) : ilYa(d.jours - 10),
            salaireConvenu: salaire,
            statut: statutPlacement,
            finPeriodeEssai: d.statut === "PLACEMENT_CONFIRME" ? dans(33) : ilYa(d.jours - 40),
            createdAt: ilYa(Math.max(0, d.jours - 8)),
          },
        });
        await prisma.historiqueStatut.create({
          data: { entite: "PLACEMENT", placementId: placement.id, nouveauStatut: statutPlacement, auteurId: conseillerId ?? admin.id },
        });
        const payee = statutPlacement === "DEFINITIF";
        await prisma.facture.create({
          data: {
            numero: `FAC-2025-${String(num).padStart(4, "0")}`,
            placementId: placement.id,
            montant: Math.round(salaire * 0.5),
            statut: payee ? "PAYEE" : "A_PAYER",
            moyenPaiement: payee ? "WAVE" : null,
            dateEmission: ilYa(Math.max(0, d.jours - 8)),
            dateEcheance: dans(15),
            payeeAt: payee ? ilYa(d.jours - 20) : null,
          },
        });
      }
    }
  }

  // ── Candidatures de la candidate de démo (Awa Koné) ────────
  const offres = await prisma.demandePersonnel.findMany({ where: { publiee: true }, orderBy: { createdAt: "asc" } });
  const offreRecep = offres.find((o) => o.intitule === "Réceptionniste de nuit")!;
  const offreServeur = offres.find((o) => o.intitule === "Serveur(se)")!;
  const offreTraiteur = offres.find((o) => o.intitule.startsWith("Cuisinier(ère) traiteur"))!;
  const candRecep = await prisma.candidature.create({
    data: { demandeId: offreRecep.id, candidatId: awa, statut: "PRESELECTIONNEE", createdAt: ilYa(12) },
  });
  await prisma.proposition.updateMany({ where: { demandeId: offreRecep.id, candidatId: awa }, data: { candidatureId: candRecep.id } });
  await prisma.candidature.create({ data: { demandeId: offreServeur.id, candidatId: awa, statut: "ENVOYEE", createdAt: ilYa(1) } });
  await prisma.candidature.create({ data: { demandeId: offreTraiteur.id, candidatId: ibrahim, statut: "EN_ETUDE", createdAt: ilYa(2) } });

  // ── Notes internes, notifications, journal ─────────────────
  await prisma.noteInterne.createMany({
    data: [
      { conseillerId: conseiller1.id, candidatId: mohamed, contenu: "Références de l'ancien employeur à rappeler (Maquis Le Baobab). Bon essai en cuisine." },
      { conseillerId: conseiller1.id, candidatId: awa, contenu: "Très bonne présentation, anglais courant. À privilégier pour la réception." },
      { conseillerId: conseiller2.id, candidatId: fatou, contenu: "Souhaite rester côté Koumassi / Marcory pour le transport." },
    ],
  });
  await prisma.notification.createMany({
    data: [
      { userId: employeurs[0], type: "CANDIDAT_PROPOSE", titre: "Nouveaux candidats proposés", contenu: "3 candidats ont été proposés pour « Cuisinier(ère) ».", lien: "/employeur/candidats-proposes", createdAt: ilYa(3) },
      { userId: employeurs[0], type: "COORDONNEES_ACCORDEES", titre: "Coordonnées accordées", contenu: "Les coordonnées de Seydou S. sont désormais visibles.", lien: "/employeur/candidats-proposes", createdAt: ilYa(2) },
      { userId: employeurs[0], type: "PLACEMENT_CONFIRME", titre: "Placement confirmé", contenu: "Estelle B. rejoint votre équipe comme Réceptionniste de nuit.", lien: "/employeur/demandes", createdAt: ilYa(1) },
      { userId: awa, type: "NOUVELLE_OFFRE", titre: "Nouvelle offre pour vous", contenu: "Serveur(se) restaurant gastronomique — Hôtel Lagune Plateau", lien: "/offres", createdAt: ilYa(1) },
      { userId: admin.id, type: "NOUVELLE_DEMANDE", titre: "Nouvelle demande de personnel", contenu: "Hôtel Lagune Plateau : 3 femmes de chambre.", lien: "/admin/demandes", createdAt: ilYa(0) },
    ],
  });
  await prisma.journalActivite.createMany({
    data: [
      { userId: admin.id, action: "EMPLOYEUR_VALIDE", cibleType: "EMPLOYEUR", cibleId: employeurs[0], createdAt: ilYa(85) },
      { userId: conseiller1.id, action: "CANDIDAT_VERIFIE", cibleType: "CANDIDAT", cibleId: awa, createdAt: ilYa(30) },
    ],
  });

  // Taux de complétion calculé avec la même règle que l'application
  const tous = await prisma.candidat.findMany({
    include: { documents: true, _count: { select: { metiers: true, experiences: true, formations: true } } },
  });
  for (const c of tous) {
    const { taux } = calculerCompletion({
      ...c,
      nbMetiers: c._count.metiers,
      nbExperiences: c._count.experiences,
      nbFormations: c._count.formations,
    });
    await prisma.candidat.update({ where: { userId: c.userId }, data: { tauxCompletion: taux } });
  }

  const compte = await prisma.user.count();
  console.log(`✔ Seed terminé : ${compte} comptes, ${demandesData.length} demandes.`);
  console.log(`  Mot de passe de tous les comptes de démo : ${MOT_DE_PASSE}`);
  console.log("  admin@talenthotel.ci · conseiller@talenthotel.ci · employeur@talenthotel.ci · candidat@talenthotel.ci");
  console.log("  Employeur non validé : cheztantie@resto.ci");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

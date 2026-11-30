// Calcul du taux de complétion du profil candidat.
// Fonction pure (pas d'accès base) : utilisée par l'application et par le seed.

export type DonneesCompletion = {
  prenom: string;
  nom: string;
  dateNaissance: Date | null;
  telephoneContact: string | null;
  quartierId: string | null;
  niveau: string | null;
  typesContrat: string[];
  langues: string[];
  competences: string[];
  nbMetiers: number;
  nbExperiences: number;
  nbFormations: number;
  documents: { type: string; statutControle: string }[];
};

export const ETAPES_PROFIL = [
  { n: 1, cle: "identite", titre: "Identité", obligatoire: true },
  { n: 2, cle: "metier", titre: "Métier recherché", obligatoire: true },
  { n: 3, cle: "experiences", titre: "Expériences", obligatoire: true },
  { n: 4, cle: "formations", titre: "Formations", obligatoire: false },
  { n: 5, cle: "competences", titre: "Compétences et langues", obligatoire: true },
  { n: 6, cle: "documents", titre: "Documents", obligatoire: true },
] as const;

export type CleEtape = (typeof ETAPES_PROFIL)[number]["cle"];

export function etatEtapes(d: DonneesCompletion): Record<CleEtape, boolean> {
  const docValide = (types: string[]) => d.documents.some((x) => types.includes(x.type) && x.statutControle !== "REFUSE");
  return {
    identite: Boolean(d.prenom && d.nom && d.dateNaissance && d.telephoneContact && d.quartierId),
    metier: d.nbMetiers > 0 && Boolean(d.niveau) && d.typesContrat.length > 0,
    // Un débutant peut ne déclarer aucune expérience.
    experiences: d.nbExperiences > 0 || d.niveau === "DEBUTANT",
    formations: d.nbFormations > 0,
    competences: d.langues.length > 0 && d.competences.length > 0,
    documents: docValide(["CNI", "PASSEPORT"]) && docValide(["CV"]),
  };
}

export function calculerCompletion(d: DonneesCompletion) {
  const etats = etatEtapes(d);
  const faites = ETAPES_PROFIL.filter((e) => etats[e.cle]).length;
  const manquantes = ETAPES_PROFIL.filter((e) => e.obligatoire && !etats[e.cle]);
  return {
    etats,
    taux: Math.round((faites / ETAPES_PROFIL.length) * 100),
    /** Toutes les étapes obligatoires sont remplies : le candidat peut postuler. */
    complet: manquantes.length === 0,
    premiereManquante: manquantes[0]?.n ?? null,
  };
}

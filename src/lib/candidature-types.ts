export const STATUTS = ["nouveau", "contacté", "inscrit", "refusé"] as const;

export type Candidature = {
  id: string;
  nom: string;
  prenoms: string;
  date_naissance: string | null;
  lieu_naissance: string | null;
  nationalite: string | null;
  niveau_etude: string | null;
  sexe: string | null;
  adresse: string | null;
  ville: string | null;
  email: string;
  telephone: string;
  telephone_secondaire: string | null;
  specialisation: string;
  statut: string;
  created_at: string;
};

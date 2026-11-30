import type {
  Disponibilite,
  MoyenPaiement,
  NiveauExperience,
  ResultatEntretien,
  StatutCandidature,
  StatutFacture,
  StatutPipeline,
  StatutPlacement,
  StatutProposition,
  StatutValidation,
  StatutVerification,
  TypeContrat,
  TypeDocument,
  TypeEtablissement,
  StatutControleDocument,
} from "@prisma/client";

export type Ton = "primaire" | "accent" | "succes" | "ambre" | "erreur" | "info" | "neutre";
type Etiquette = { label: string; ton: Ton };

export const PIPELINE: { statut: StatutPipeline; label: string; ton: Ton }[] = [
  { statut: "DEMANDE_RECUE", label: "Demande reçue", ton: "primaire" },
  { statut: "VALIDEE", label: "Validée", ton: "primaire" },
  { statut: "RECHERCHE_EN_COURS", label: "Recherche en cours", ton: "accent" },
  { statut: "CANDIDATS_PROPOSES", label: "Candidats proposés", ton: "primaire" },
  { statut: "ENTRETIEN_PLANIFIE", label: "Entretien planifié", ton: "accent" },
  { statut: "ENTRETIEN_EFFECTUE", label: "Entretien effectué", ton: "accent" },
  { statut: "OFFRE_FAITE", label: "Offre faite", ton: "ambre" },
  { statut: "PLACEMENT_CONFIRME", label: "Placement confirmé", ton: "succes" },
  { statut: "PERIODE_ESSAI", label: "Période d'essai", ton: "succes" },
  { statut: "PLACEMENT_DEFINITIF", label: "Placement définitif", ton: "succes" },
  { statut: "CLOTURE", label: "Clôturé", ton: "neutre" },
];

export const STATUT_PIPELINE: Record<StatutPipeline, Etiquette> = Object.fromEntries(
  PIPELINE.map((p) => [p.statut, { label: p.label, ton: p.ton }]),
) as Record<StatutPipeline, Etiquette>;

/** Libellé simplifié montré à l'employeur (maquette « Mes demandes »). */
export function statutDemandeEmployeur(s: StatutPipeline): Etiquette {
  switch (s) {
    case "DEMANDE_RECUE":
      return { label: "En attente", ton: "info" };
    case "VALIDEE":
    case "RECHERCHE_EN_COURS":
      return { label: "En cours de présélection", ton: "ambre" };
    case "CANDIDATS_PROPOSES":
      return { label: "Candidats proposés", ton: "succes" };
    case "ENTRETIEN_PLANIFIE":
    case "ENTRETIEN_EFFECTUE":
      return { label: "Entretiens en cours", ton: "accent" };
    case "OFFRE_FAITE":
      return { label: "Offre faite", ton: "ambre" };
    case "PLACEMENT_CONFIRME":
    case "PERIODE_ESSAI":
    case "PLACEMENT_DEFINITIF":
      return { label: "Placement confirmé", ton: "primaire" };
    case "CLOTURE":
      return { label: "Clôturée", ton: "neutre" };
  }
}

export const STATUT_VERIFICATION: Record<StatutVerification, Etiquette> = {
  NON_VERIFIE: { label: "Non vérifié", ton: "neutre" },
  EN_COURS: { label: "En cours de vérification", ton: "ambre" },
  VERIFIE: { label: "Profil vérifié", ton: "accent" },
  REFUSE: { label: "Refusé", ton: "erreur" },
};

export const STATUT_VALIDATION: Record<StatutValidation, Etiquette> = {
  EN_ATTENTE: { label: "En attente de validation", ton: "ambre" },
  VALIDE: { label: "Validé", ton: "succes" },
  REFUSE: { label: "Refusé", ton: "erreur" },
};

export const STATUT_PROPOSITION: Record<StatutProposition, Etiquette> = {
  PRESELECTIONNE: { label: "Présélectionné (interne)", ton: "neutre" },
  PROPOSE: { label: "Proposé", ton: "info" },
  ACCORDE: { label: "Coordonnées accordées", ton: "succes" },
  ENTRETIEN_PLANIFIE: { label: "Entretien planifié", ton: "accent" },
  ENTRETIEN_EFFECTUE: { label: "Entretien effectué", ton: "accent" },
  OFFRE_FAITE: { label: "Offre faite", ton: "ambre" },
  RETENU: { label: "Retenu", ton: "primaire" },
  ECARTE_PAR_EMPLOYEUR: { label: "Écarté par l'employeur", ton: "erreur" },
  RETIRE_PAR_AGENCE: { label: "Retiré par l'agence", ton: "neutre" },
  DESISTEMENT_CANDIDAT: { label: "Désistement", ton: "neutre" },
};

export const STATUT_CANDIDATURE: Record<StatutCandidature, Etiquette> = {
  ENVOYEE: { label: "En attente", ton: "ambre" },
  EN_ETUDE: { label: "En cours d'étude", ton: "info" },
  PRESELECTIONNEE: { label: "Présélectionnée", ton: "succes" },
  NON_RETENUE: { label: "Non retenue", ton: "neutre" },
  RETIREE: { label: "Retirée", ton: "neutre" },
};

export const STATUT_PLACEMENT: Record<StatutPlacement, Etiquette> = {
  CONFIRME: { label: "Confirmé", ton: "succes" },
  PERIODE_ESSAI: { label: "Période d'essai", ton: "ambre" },
  DEFINITIF: { label: "Définitif", ton: "primaire" },
  ROMPU_PERIODE_ESSAI: { label: "Rompu (essai)", ton: "erreur" },
  TERMINE: { label: "Terminé", ton: "neutre" },
};

export const STATUT_FACTURE: Record<StatutFacture, Etiquette> = {
  A_PAYER: { label: "À payer", ton: "ambre" },
  PAYEE: { label: "Payée", ton: "succes" },
  ANNULEE: { label: "Annulée", ton: "neutre" },
};

export const STATUT_DOCUMENT: Record<StatutControleDocument, Etiquette> = {
  A_CONTROLER: { label: "À contrôler", ton: "ambre" },
  VALIDE: { label: "Validé", ton: "succes" },
  REFUSE: { label: "Refusé", ton: "erreur" },
};

export const RESULTAT_ENTRETIEN: Record<ResultatEntretien, Etiquette> = {
  EN_ATTENTE: { label: "À venir", ton: "info" },
  FAVORABLE: { label: "Favorable", ton: "succes" },
  DEFAVORABLE: { label: "Défavorable", ton: "erreur" },
  ABSENT: { label: "Absent", ton: "neutre" },
};

export const CONTRAT: Record<TypeContrat, string> = {
  CDI: "CDI",
  CDD: "CDD",
  STAGE: "Stage",
  EXTRA: "Extra",
};

export const NIVEAU: Record<NiveauExperience, string> = {
  DEBUTANT: "Débutant (moins d'1 an)",
  JUNIOR: "1 à 3 ans",
  CONFIRME: "3 à 7 ans",
  EXPERT: "Plus de 7 ans",
};

export const DISPONIBILITE: Record<Disponibilite, string> = {
  IMMEDIATE: "Disponible immédiatement",
  SOUS_15_JOURS: "Sous 15 jours",
  SOUS_1_MOIS: "Sous 1 mois",
  EN_POSTE: "En poste, à l'écoute",
  NON_DISPONIBLE: "Non disponible",
};

export const TYPE_ETABLISSEMENT: Record<TypeEtablissement, string> = {
  HOTEL: "Hôtel",
  RESTAURANT: "Restaurant",
  TRAITEUR: "Traiteur",
  EVENEMENTIEL: "Événementiel",
  BAR_LOUNGE: "Bar / Lounge",
  RESIDENCE_HOTELIERE: "Résidence hôtelière",
  AUTRE: "Autre",
};

export const TYPE_DOCUMENT: Record<TypeDocument, string> = {
  CNI: "Carte nationale d'identité",
  PASSEPORT: "Passeport",
  CV: "CV",
  DIPLOME: "Diplôme",
  ATTESTATION_TRAVAIL: "Attestation de travail",
  CASIER_JUDICIAIRE: "Casier judiciaire",
  CERTIFICAT_MEDICAL: "Certificat médical",
  PHOTO: "Photo d'identité",
  AUTRE: "Autre document",
};

export const MOYEN_PAIEMENT: Record<MoyenPaiement, string> = {
  WAVE: "Wave",
  ORANGE_MONEY: "Orange Money",
  MTN_MOMO: "MTN MoMo",
  MOOV_MONEY: "Moov Money",
  VIREMENT: "Virement",
  ESPECES: "Espèces",
  CHEQUE: "Chèque",
};

export const AVANTAGES = ["Repas", "Transport", "Logement", "Prime", "CNPS", "Uniforme"] as const;

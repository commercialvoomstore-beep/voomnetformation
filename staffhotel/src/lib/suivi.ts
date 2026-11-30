import type { StatutCandidature, StatutProposition } from "@prisma/client";
import { STATUT_CANDIDATURE, type Ton } from "@/lib/labels";

/** Statut d'une proposition tel que le candidat le voit (sans le vocabulaire interne de l'agence). */
const VU_PAR_CANDIDAT: Record<StatutProposition, { label: string; ton: Ton }> = {
  PRESELECTIONNE: { label: "En cours d'étude", ton: "info" },
  PROPOSE: { label: "Profil transmis à l'employeur", ton: "info" },
  ACCORDE: { label: "Profil retenu par l'employeur", ton: "succes" },
  ENTRETIEN_PLANIFIE: { label: "Entretien planifié", ton: "succes" },
  ENTRETIEN_EFFECTUE: { label: "Entretien effectué", ton: "accent" },
  OFFRE_FAITE: { label: "Offre d'embauche reçue", ton: "ambre" },
  RETENU: { label: "Placement confirmé", ton: "primaire" },
  ECARTE_PAR_EMPLOYEUR: { label: "Non retenue", ton: "neutre" },
  RETIRE_PAR_AGENCE: { label: "Non retenue", ton: "neutre" },
  DESISTEMENT_CANDIDAT: { label: "Désistement", ton: "neutre" },
};

export function suiviCandidat(candidature?: StatutCandidature | null, proposition?: StatutProposition | null) {
  if (proposition) return VU_PAR_CANDIDAT[proposition];
  if (candidature) return STATUT_CANDIDATURE[candidature];
  return { label: "—", ton: "neutre" as Ton };
}

export const RETIRABLE: StatutCandidature[] = ["ENVOYEE", "EN_ETUDE"];

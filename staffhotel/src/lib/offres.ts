import "server-only";
import type { Prisma, TypeContrat } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Une « offre » = une demande de personnel publiée par l'agence, d'un employeur validé,
// et pas encore pourvue. Seuls des champs publics sont sélectionnés.
const STATUTS_OUVERTS = [
  "VALIDEE",
  "RECHERCHE_EN_COURS",
  "CANDIDATS_PROPOSES",
  "ENTRETIEN_PLANIFIE",
  "ENTRETIEN_EFFECTUE",
] as const;

export const whereOffrePublique: Prisma.DemandePersonnelWhereInput = {
  publiee: true,
  statut: { in: [...STATUTS_OUVERTS] },
  employeur: { statutValidation: "VALIDE" },
};

export const selectOffre = {
  id: true,
  intitule: true,
  contrat: true,
  nombrePostes: true,
  salaireMin: true,
  salaireMax: true,
  avantages: true,
  urgence: true,
  horaires: true,
  publieeAt: true,
  createdAt: true,
  metier: { select: { slug: true, libelle: true, icone: true } },
  ville: { select: { nom: true } },
  quartier: { select: { nom: true } },
  employeur: { select: { nomEtablissement: true, type: true } },
} satisfies Prisma.DemandePersonnelSelect;

export type Offre = Prisma.DemandePersonnelGetPayload<{ select: typeof selectOffre }>;

export type FiltresOffres = {
  metiers?: string[]; // slugs
  ville?: string; // id
  contrat?: TypeContrat;
  urgent?: boolean;
  tri?: "recentes" | "salaire";
};

export function lireFiltres(sp: Record<string, string | string[] | undefined>): FiltresOffres {
  const tab = (v?: string | string[]) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const contrat = typeof sp.contrat === "string" && ["CDI", "CDD", "STAGE", "EXTRA"].includes(sp.contrat) ? (sp.contrat as TypeContrat) : undefined;
  return {
    metiers: tab(sp.metier).filter(Boolean),
    ville: typeof sp.ville === "string" && sp.ville ? sp.ville : undefined,
    contrat,
    urgent: sp.urgent === "1",
    tri: sp.tri === "salaire" ? "salaire" : "recentes",
  };
}

export function chercherOffres(f: FiltresOffres, take = 50) {
  return prisma.demandePersonnel.findMany({
    where: {
      ...whereOffrePublique,
      ...(f.metiers?.length ? { metier: { slug: { in: f.metiers } } } : {}),
      ...(f.ville ? { villeId: f.ville } : {}),
      ...(f.contrat ? { contrat: f.contrat } : {}),
      ...(f.urgent ? { urgence: "URGENTE" as const } : {}),
    },
    select: selectOffre,
    orderBy:
      f.tri === "salaire"
        ? [{ salaireMax: { sort: "desc", nulls: "last" } }, { publieeAt: "desc" }]
        : [{ urgence: "desc" }, { publieeAt: "desc" }],
    take,
  });
}

export function compterOffresParMetier() {
  return prisma.demandePersonnel.groupBy({ by: ["metierId"], where: whereOffrePublique, _count: true });
}

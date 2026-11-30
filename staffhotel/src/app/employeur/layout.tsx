import { FileText, LayoutDashboard, PlusCircle, ReceiptText, Users } from "lucide-react";
import { employeurCourant } from "@/lib/permissions";
import { EnTeteEspace } from "@/components/layout/EnTeteEspace";
import { FermerMenus } from "@/components/layout/FermerMenus";
import { PiedDePageSimple } from "@/components/layout/PiedDePage";
import { Alerte } from "@/components/ui";

const NAV = [
  { href: "/employeur/tableau-de-bord", label: "Tableau de bord", icone: LayoutDashboard },
  { href: "/employeur/nouvelle-demande", label: "Nouvelle demande", icone: PlusCircle },
  { href: "/employeur/demandes", label: "Mes demandes", icone: FileText },
  { href: "/employeur/candidats-proposes", label: "Candidats proposés", icone: Users },
  { href: "/employeur/factures", label: "Factures", icone: ReceiptText },
];

export default async function LayoutEmployeur({ children }: { children: React.ReactNode }) {
  const { user, employeur: e } = await employeurCourant();
  const lieu = [e.ville?.nom, e.quartier?.nom].filter(Boolean).join(", ");

  return (
    <div className="flex min-h-dvh flex-col">
      <FermerMenus />
      <EnTeteEspace
        userId={user.id}
        accueil="/employeur/tableau-de-bord"
        nav={NAV}
        nom={e.nomEtablissement}
        sousTitre={lieu}
        prenom={e.nomEtablissement.split(" ")[0]}
        nomFamille={e.nomEtablissement.split(" ")[1]}
        liensCompte={[{ href: "/employeur/etablissement", label: "Mon établissement" }]}
      />
      {e.statutValidation !== "VALIDE" && (
        <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6">
          {e.statutValidation === "EN_ATTENTE" ? (
            <Alerte ton="ambre" titre="Compte en cours de validation">
              Notre équipe vérifie les informations de votre établissement (en général sous 24 h ouvrées). Vous pourrez ensuite
              publier des demandes de personnel et consulter les candidats proposés. Vous pouvez dès maintenant compléter la fiche de
              votre établissement.
            </Alerte>
          ) : (
            <Alerte ton="erreur" titre="Compte non validé">
              {e.motifRefus ?? "Votre compte n'a pas pu être validé."} Contactez l&apos;agence pour en savoir plus.
            </Alerte>
          )}
        </div>
      )}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <PiedDePageSimple />
    </div>
  );
}

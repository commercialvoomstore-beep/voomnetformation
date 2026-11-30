import type { Metadata } from "next";
import Link from "next/link";
import { FormulaireConnexion } from "./FormulaireConnexion";

export const metadata: Metadata = { title: "Connexion" };

export default async function Connexion({ searchParams }: { searchParams: Promise<{ suite?: string; verifie?: string }> }) {
  const { suite, verifie } = await searchParams;
  return (
    <>
      <h1 className="text-3xl">Connexion</h1>
      <p className="mt-2 text-texte-doux">Accédez à votre espace candidat, employeur ou agence.</p>
      {verifie && (
        <p className="mt-4 rounded-[8px] bg-succes-50 px-4 py-3 text-sm text-succes">Numéro vérifié. Vous pouvez vous connecter.</p>
      )}
      <div className="mt-8">
        <FormulaireConnexion suite={suite} />
      </div>
      <p className="mt-6 text-center text-sm text-texte-doux">
        Pas encore de compte ? <Link href="/inscription" className="lien">Inscrivez-vous</Link>
      </p>
      {process.env.NODE_ENV !== "production" && (
        <div className="mt-8 rounded-[10px] border border-dashed border-bordure p-4 text-xs text-texte-doux">
          <p className="font-semibold text-texte">Comptes de démonstration (mot de passe : Demo2025!)</p>
          <ul className="mt-1 space-y-0.5">
            <li>admin@talenthotel.ci — administrateur</li>
            <li>conseiller@talenthotel.ci — conseiller</li>
            <li>employeur@talenthotel.ci — Hôtel Lagune Plateau</li>
            <li>cheztantie@resto.ci — employeur non validé</li>
            <li>candidat@talenthotel.ci — Awa Koné</li>
          </ul>
        </div>
      )}
    </>
  );
}

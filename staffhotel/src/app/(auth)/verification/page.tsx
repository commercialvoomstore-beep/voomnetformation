import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Smartphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatTelephone } from "@/lib/format";
import { FormulaireCode } from "./FormulaireCode";

export const metadata: Metadata = { title: "Vérification du numéro" };

export default async function Verification({ searchParams }: { searchParams: Promise<{ u?: string }> }) {
  const { u } = await searchParams;
  const user = u ? await prisma.user.findUnique({ where: { id: u }, select: { id: true, telephone: true, statut: true } }) : null;
  if (!user) redirect("/inscription");
  if (user.statut !== "EN_ATTENTE") redirect("/connexion");

  const tel = formatTelephone(user.telephone);
  const masque = tel.replace(/(\d{2}) (\d{2}) (\d{2})(?= \d{2}$)/, "$1 •• ••");

  return (
    <>
      <span className="flex size-14 items-center justify-center rounded-full bg-primaire-50 text-primaire">
        <Smartphone className="size-7" aria-hidden />
      </span>
      <h1 className="mt-5 text-3xl">Vérifiez votre numéro</h1>
      <p className="mt-2 text-texte-doux">
        Saisissez le code à 6 chiffres envoyé au <strong className="text-texte">{masque}</strong>. Il est valable 15 minutes.
      </p>
      {process.env.NODE_ENV !== "production" && (
        <p className="mt-4 rounded-[8px] border border-dashed border-bordure p-3 text-xs text-texte-doux">
          Mode développement : aucun SMS n&apos;est envoyé, le code est affiché dans le terminal où tourne <code>npm run dev</code>.
        </p>
      )}
      <div className="mt-8">
        <FormulaireCode userId={user.id} />
      </div>
      <p className="mt-6 text-center text-sm text-texte-doux">
        Mauvais numéro ? <Link href="/contact" className="lien">Contactez-nous</Link>
      </p>
    </>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { LogIn } from "lucide-react";
import { Alerte, Bouton } from "@/components/ui";
import { Champ } from "@/components/ui/Champ";

export function FormulaireConnexion({ suite }: { suite?: string }) {
  const [erreur, setErreur] = useState<React.ReactNode>(null);
  const [enCours, setEnCours] = useState(false);
  const router = useRouter();

  async function soumettre(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);
    const fd = new FormData(e.currentTarget);
    const r = await signIn("credentials", {
      identifiant: fd.get("identifiant"),
      motDePasse: fd.get("motDePasse"),
      redirect: false,
    });
    if (r?.ok) {
      // La page /connexion/suite redirige vers l'espace du rôle (ou `suite`).
      router.replace(`/connexion/suite${suite ? `?suite=${encodeURIComponent(suite)}` : ""}`);
      router.refresh();
      return;
    }
    setEnCours(false);
    const code = r?.error ?? "";
    if (code.startsWith("NON_VERIFIE:")) {
      const id = code.split(":")[1];
      setErreur(
        <>
          Votre numéro n&apos;est pas encore vérifié.{" "}
          <Link href={`/verification?u=${id}`} className="font-semibold underline">Saisir mon code</Link>
        </>,
      );
    } else if (code === "SUSPENDU") {
      setErreur("Ce compte est suspendu. Contactez l'agence.");
    } else {
      setErreur("Identifiant ou mot de passe incorrect.");
    }
  }

  return (
    <form onSubmit={soumettre} className="space-y-4">
      {erreur && <Alerte ton="erreur">{erreur}</Alerte>}
      <Champ id="identifiant" label="E-mail ou téléphone">
        <input id="identifiant" name="identifiant" required autoComplete="username" className="champ" placeholder="07 00 00 00 00 ou nom@exemple.ci" />
      </Champ>
      <Champ id="motDePasse" label="Mot de passe">
        <input id="motDePasse" name="motDePasse" type="password" required autoComplete="current-password" className="champ" />
      </Champ>
      <Bouton type="submit" taille="lg" className="w-full" disabled={enCours}>
        <LogIn className="size-5" aria-hidden /> {enCours ? "Connexion…" : "Se connecter"}
      </Bouton>
    </form>
  );
}

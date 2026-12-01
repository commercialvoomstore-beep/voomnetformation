import "server-only";
import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { normaliserTelephone } from "@/lib/format";

export const ACCUEIL_PAR_ROLE: Record<Role, string> = {
  CANDIDAT: "/candidat/tableau-de-bord",
  EMPLOYEUR: "/employeur/tableau-de-bord",
  CONSEILLER: "/admin/tableau-de-bord",
  ADMIN: "/admin/tableau-de-bord",
};

/** Retrouve un compte par e-mail ou par téléphone. */
export function trouverParIdentifiant(identifiant: string) {
  const id = identifiant.trim();
  return id.includes("@")
    ? prisma.user.findUnique({ where: { email: id.toLowerCase() } })
    : prisma.user.findUnique({ where: { telephone: normaliserTelephone(id) } });
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/connexion" },
  providers: [
    CredentialsProvider({
      name: "Identifiants",
      credentials: {
        identifiant: { label: "E-mail ou téléphone", type: "text" },
        motDePasse: { label: "Mot de passe", type: "password" },
      },
      async authorize(creds) {
        if (!creds?.identifiant || !creds.motDePasse) return null;
        const user = await trouverParIdentifiant(creds.identifiant);
        if (!user || !(await bcrypt.compare(creds.motDePasse, user.motDePasseHash))) return null;
        if (user.statut === "SUSPENDU") throw new Error("SUSPENDU");
        if (user.statut === "EN_ATTENTE") throw new Error(`NON_VERIFIE:${user.id}`);
        await prisma.user.update({ where: { id: user.id }, data: { derniereConnexion: new Date() } });
        await prisma.journalActivite.create({ data: { userId: user.id, action: "CONNEXION" } });
        return { id: user.id, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = { ...session.user, id: token.id, role: token.role };
      return session;
    },
  },
};

export type Utilisateur = { id: string; role: Role };

export async function utilisateurCourant(): Promise<Utilisateur | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  // Revérifié à chaque requête : un compte suspendu (ou supprimé) perd l'accès
  // immédiatement, sans attendre l'expiration de sa session.
  const u = await prisma.user.findUnique({ where: { id: session.user.id }, select: { statut: true, role: true } });
  if (!u || u.statut !== "ACTIF") return null;
  return { id: session.user.id, role: u.role };
}

/** À appeler en tête de chaque page / action protégée. */
export async function exigerRole(...roles: Role[]): Promise<Utilisateur> {
  const u = await utilisateurCourant();
  if (!u) redirect("/connexion");
  if (!roles.includes(u.role)) redirect(ACCUEIL_PAR_ROLE[u.role]);
  return u;
}

export const ROLES_AGENCE: Role[] = ["ADMIN", "CONSEILLER"];

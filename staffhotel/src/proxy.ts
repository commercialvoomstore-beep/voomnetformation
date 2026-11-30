import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Protection des espaces par rôle. Chaque page et chaque action serveur
// revérifie aussi le rôle (exigerRole) : le proxy n'est qu'un premier filtre.
const ESPACES: { prefixe: string; roles: string[] }[] = [
  { prefixe: "/candidat", roles: ["CANDIDAT"] },
  { prefixe: "/employeur", roles: ["EMPLOYEUR"] },
  { prefixe: "/admin", roles: ["ADMIN", "CONSEILLER"] },
];

const ACCUEIL: Record<string, string> = {
  CANDIDAT: "/candidat/tableau-de-bord",
  EMPLOYEUR: "/employeur/tableau-de-bord",
  CONSEILLER: "/admin/tableau-de-bord",
  ADMIN: "/admin/tableau-de-bord",
};

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const espace = ESPACES.find((e) => pathname === e.prefixe || pathname.startsWith(`${e.prefixe}/`));
  if (!espace) return NextResponse.next();

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) {
    const url = new URL("/connexion", req.url);
    url.searchParams.set("suite", pathname);
    return NextResponse.redirect(url);
  }
  if (!espace.roles.includes(token.role)) {
    return NextResponse.redirect(new URL(ACCUEIL[token.role] ?? "/", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/candidat/:path*", "/employeur/:path*", "/admin/:path*"],
};

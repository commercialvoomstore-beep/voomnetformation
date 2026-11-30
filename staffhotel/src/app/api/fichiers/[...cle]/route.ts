import { NextResponse } from "next/server";
import { utilisateurCourant } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stockage, TYPES_ACCEPTES } from "@/lib/stockage";

const MIME_PAR_EXT = Object.fromEntries(Object.entries(TYPES_ACCEPTES).map(([m, e]) => [e, m]));

// Sert un document privé. Droits : le candidat propriétaire, ou l'agence.
// Les employeurs n'ont jamais accès aux documents des candidats.
export async function GET(_req: Request, { params }: { params: Promise<{ cle: string[] }> }) {
  const u = await utilisateurCourant();
  if (!u) return new NextResponse("Non autorisé", { status: 401 });

  const cle = (await params).cle.join("/");
  const doc = await prisma.document.findFirst({ where: { fichierUrl: cle }, select: { candidatId: true, nomFichier: true } });
  const photo = doc ? null : await prisma.candidat.findFirst({ where: { photoUrl: cle }, select: { userId: true } });
  const proprietaire = doc?.candidatId ?? photo?.userId;
  if (!proprietaire) return new NextResponse("Introuvable", { status: 404 });

  const agence = u.role === "ADMIN" || u.role === "CONSEILLER";
  if (!agence && u.id !== proprietaire) return new NextResponse("Accès refusé", { status: 403 });

  const contenu = await stockage.lire(cle);
  if (!contenu) return new NextResponse("Fichier absent du stockage", { status: 404 });

  const ext = cle.split(".").pop() ?? "";
  return new NextResponse(new Uint8Array(contenu), {
    headers: {
      "Content-Type": MIME_PAR_EXT[ext] ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${encodeURIComponent(doc?.nomFichier ?? `photo.${ext}`)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

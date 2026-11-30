"use server";

import { revalidatePath } from "next/cache";
import { utilisateurCourant } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function marquerNotificationsLues() {
  const u = await utilisateurCourant();
  if (!u) return;
  await prisma.notification.updateMany({ where: { userId: u.id, lu: false }, data: { lu: true } });
  revalidatePath("/", "layout");
}

export async function marquerNotificationLue(id: string) {
  const u = await utilisateurCourant();
  if (!u) return;
  await prisma.notification.updateMany({ where: { id, userId: u.id }, data: { lu: true } });
  revalidatePath("/", "layout");
}

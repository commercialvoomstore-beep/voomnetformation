import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { SITE } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: `${SITE.nom} — ${SITE.slogan}`, template: `%s · ${SITE.nom}` },
  description:
    "Recrutez du personnel vérifié en hôtellerie-restauration à Abidjan : serveurs, cuisiniers, réceptionnistes, femmes de chambre, barmen…",
};

export const viewport: Viewport = { themeColor: "#0F3D3E" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}

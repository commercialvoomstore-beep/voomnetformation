import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { SHARED_METADATA } from "@/lib/seo";
import { Providers } from "./providers";
import "../styles.css";

export const metadata: Metadata = {
  title: "VOOMNET Formation — Institut d'Excellence Hôtellerie & Restauration",
  description:
    "VOOMNET, école hôtelière à Abidjan : formation qualifiante en hôtellerie, restauration, cuisine et tourisme en Côte d'Ivoire. Formation hôtellerie pour adulte, double certification.",
  authors: [{ name: "VOOMNET Formation" }],
  robots: "index, follow, max-image-preview:large",
  icons: { icon: { url: "/favicon.png", type: "image/png" } },
  openGraph: {
    ...SHARED_METADATA.openGraph,
    title: "VOOMNET Formation — Institut d'Excellence Hôtellerie & Restauration",
    description:
      "École de formation en tourisme et hôtellerie en Côte d'Ivoire : hôtellerie restauration, école de cuisine à Abidjan, réception et bar. Double certification internationale.",
  },
  twitter: SHARED_METADATA.twitter,
};

const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": "https://www.voomnetformation.ci/#organization",
  name: "VOOMNET Formation",
  legalName: "VOOMNET Formation",
  alternateName: "Institut d'Excellence Hôtellerie & Restauration",
  description:
    "VOOMNET Formation est une école hôtelière et un centre de formation qualifiante en hôtellerie, restauration, cuisine et tourisme basé à Abidjan, Côte d'Ivoire, délivrant une double certification internationale reconnue et accompagnant ses diplômés vers l'emploi dans les métiers de l'hébergement, de la restauration et de la réception.",
  url: "https://www.voomnetformation.ci",
  logo: "https://www.voomnetformation.ci/favicon.png",
  image: "https://www.voomnetformation.ci/og-image.jpg",
  email: "contact@voomnetformation.ci",
  telephone: "+225 05 01 69 02 02",
  priceRange: "299000 FCFA - 799000 FCFA",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Abidjan",
    addressCountry: "CI",
  },
  sameAs: [
    "https://facebook.com/voomnetformation",
    "https://instagram.com/voomnetformation",
    "https://linkedin.com/company/voomnetformation",
    "https://youtube.com/@voomnetformation",
  ],
  areaServed: [
    { "@type": "Country", name: "Côte d'Ivoire" },
    { "@type": "Country", name: "Bénin" },
    { "@type": "Country", name: "Burkina Faso" },
    { "@type": "Country", name: "Cap-Vert" },
    { "@type": "Country", name: "Gambie" },
    { "@type": "Country", name: "Ghana" },
    { "@type": "Country", name: "Guinée" },
    { "@type": "Country", name: "Guinée-Bissau" },
    { "@type": "Country", name: "Liberia" },
    { "@type": "Country", name: "Mali" },
    { "@type": "Country", name: "Mauritanie" },
    { "@type": "Country", name: "Niger" },
    { "@type": "Country", name: "Nigeria" },
    { "@type": "Country", name: "Sénégal" },
    { "@type": "Country", name: "Sierra Leone" },
    { "@type": "Country", name: "Togo" },
  ],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+225 05 01 69 02 02",
    contactType: "Admissions",
    areaServed: "Afrique de l'Ouest",
    availableLanguage: [
      "French",
      "English",
      "Spanish",
      "Portuguese",
      "Arabic",
      "Chinese",
      "Hindi",
      "Bengali",
      "Russian",
      "Urdu",
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // LanguageProvider updates lang and dir on the client.
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Jost:wght@300;400;500;600&display=swap"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
        <JsonLd data={ORGANIZATION} />
      </body>
    </html>
  );
}

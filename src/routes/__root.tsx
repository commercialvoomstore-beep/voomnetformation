import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "VOOMNET Formation — Institut d'Excellence Hôtellerie & Restauration" },
      {
        name: "description",
        content:
          "Formations professionnelles en hôtellerie, restauration, réception et anglais professionnel. Double certification internationale. Candidatures ouvertes en Afrique de l'Ouest : Côte d'Ivoire, Sénégal, Mali, Burkina Faso, Bénin, Togo, Ghana, Nigeria, Guinée, Cap-Vert et plus.",
      },
      { name: "author", content: "VOOMNET Formation" },
      { property: "og:title", content: "VOOMNET Formation — Institut d'Excellence Hôtellerie & Restauration" },
      {
        property: "og:description",
        content:
          "Former l'élite africaine de l'hospitalité : hébergement, restauration, réception, langues. Double certification internationale.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "VOOMNET Formation" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@VoomnetFormation" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Jost:wght@300;400;500;600&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],

    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "VOOMNET Formation",
          alternateName: "Institut d'Excellence Hôtellerie & Restauration",
          description:
            "Formations professionnelles en hôtellerie, restauration, réception et anglais professionnel avec double certification internationale.",
          url: "https://original-site-repro.lovable.app",
          telephone: "+225 05 01 69 02 02",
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
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}

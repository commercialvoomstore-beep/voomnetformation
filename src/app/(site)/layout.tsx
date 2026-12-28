import type { ReactNode } from "react";
// @ts-expect-error - JSX component without type declarations
import SiteApp from "@/components/SiteApp.jsx";

/** The layout stays mounted across pages, so the language and menu state persist. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteApp />
      {children}
    </>
  );
}

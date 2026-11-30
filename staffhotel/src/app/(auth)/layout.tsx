import { BadgeCheck, Clock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <aside className="hidden flex-col justify-between bg-primaire p-10 text-white lg:flex">
        <Logo clair />
        <div className="max-w-md">
          <h2 className="text-3xl">Le recrutement hôtelier, en confiance.</h2>
          <ul className="mt-8 space-y-4 text-white/85">
            <li className="flex gap-3"><ShieldCheck className="size-5 shrink-0 text-accent" aria-hidden />Profils vérifiés : identité, entretien, références</li>
            <li className="flex gap-3"><Clock className="size-5 shrink-0 text-accent" aria-hidden />3 à 5 candidats présélectionnés sous 24 h</li>
            <li className="flex gap-3"><BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden />Gratuit pour les candidats</li>
          </ul>
        </div>
        <p className="text-sm text-white/60">Abidjan, Côte d&apos;Ivoire</p>
      </aside>
      <main className="flex flex-col px-4 py-8 sm:px-10">
        <div className="lg:hidden"><Logo /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">{children}</div>
      </main>
    </div>
  );
}

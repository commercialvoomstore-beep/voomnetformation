import Link from "next/link";
import { SITE } from "@/lib/config";
import { BoutonWhatsApp } from "./WhatsApp";

export function PiedDePageSimple() {
  return (
    <footer className="mt-12 border-t border-bordure bg-creme">
      <div className="conteneur flex flex-col gap-4 py-5 text-sm md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-semibold">{SITE.nom}</span>
          <span className="mx-2 text-texte-doux">•</span>
          <span className="text-texte-doux">{SITE.signature}</span>
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <BoutonWhatsApp />
          <nav className="flex gap-3 text-texte-doux" aria-label="Liens légaux">
            <Link href="/contact" className="hover:text-texte">Aide</Link>
            <Link href="/cgu" className="hover:text-texte">CGU</Link>
            <Link href="/confidentialite" className="hover:text-texte">Confidentialité</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function PiedDePagePublic() {
  return (
    <footer className="mt-16 bg-primaire text-white/85">
      <div className="conteneur grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="text-lg font-bold text-white">{SITE.nom}</p>
          <p className="mt-2 text-sm">{SITE.slogan}. Profils vérifiés, présélection sous 24 h.</p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">Candidats</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/offres" className="hover:text-white">Offres d'emploi</Link></li>
            <li><Link href="/inscription?type=candidat" className="hover:text-white">Créer mon profil</Link></li>
            <li><Link href="/metiers/serveur" className="hover:text-white">Nos métiers</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">Employeurs</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/inscription?type=employeur" className="hover:text-white">Demander du personnel</Link></li>
            <li><Link href="/a-propos" className="hover:text-white">Notre méthode</Link></li>
            <li><Link href="/contact" className="hover:text-white">Nous contacter</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">Contact</p>
          <ul className="space-y-2 text-sm">
            <li>{SITE.adresse}</li>
            <li>{SITE.telephone}</li>
            <li>{SITE.email}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="conteneur flex flex-col gap-2 py-4 text-xs text-white/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.nom} — {SITE.signature}</p>
          <nav className="flex gap-4" aria-label="Liens légaux">
            <Link href="/mentions-legales" className="hover:text-white">Mentions légales</Link>
            <Link href="/cgu" className="hover:text-white">CGU</Link>
            <Link href="/confidentialite" className="hover:text-white">Confidentialité</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

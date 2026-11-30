import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/config";
import { BoutonWhatsApp } from "@/components/layout/WhatsApp";
import { FormulaireContact } from "./FormulaireContact";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <div className="conteneur py-12 sm:py-16">
      <h1 className="text-3xl sm:text-4xl">Contactez-nous</h1>
      <p className="mt-2 text-texte-doux">Une question, un besoin urgent de personnel ? Nous répondons rapidement.</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="carte p-5 sm:p-8">
          <FormulaireContact />
        </div>
        <aside className="space-y-4">
          <div className="carte space-y-4 p-6">
            {[
              { i: MapPin, v: SITE.adresse },
              { i: Phone, v: SITE.telephone },
              { i: Mail, v: SITE.email },
              { i: Clock, v: "Lundi – samedi, 8 h – 18 h" },
            ].map(({ i: I, v }) => (
              <p key={v} className="flex items-start gap-3">
                <I className="mt-0.5 size-5 shrink-0 text-primaire" aria-hidden />
                {v}
              </p>
            ))}
          </div>
          <div className="carte p-6">
            <p className="font-semibold">Le plus rapide : WhatsApp</p>
            <p className="mt-1 text-sm text-texte-doux">Réponse en général dans l'heure, aux heures d'ouverture.</p>
            <BoutonWhatsApp className="mt-4 w-full justify-center" />
          </div>
        </aside>
      </div>
    </div>
  );
}

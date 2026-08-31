import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type Candidature = {
  id: string;
  nom: string;
  prenoms: string;
  date_naissance: string | null;
  lieu_naissance: string | null;
  nationalite: string | null;
  niveau_etude: string | null;
  sexe: string | null;
  adresse: string | null;
  ville: string | null;
  email: string;
  telephone: string;
  telephone_secondaire: string | null;
  specialisation: string;
  statut: string;
  created_at: string;
};

const STATUTS = ["nouveau", "contacté", "inscrit", "refusé"] as const;

const SPECIALISATION_LABELS: Record<string, string> = {
  hebergement: "Hébergement",
  restauration: "Restauration",
  reception: "Réception & Réservation",
  langues: "Langues",
};

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Tableau de bord des candidatures | Voomnet Formation" },
      {
        name: "description",
        content:
          "Suivi des candidatures reçues via le formulaire d'inscription : statistiques, filtres et gestion des statuts.",
      },
      { property: "og:title", content: "Tableau de bord des candidatures" },
      {
        property: "og:description",
        content: "Statistiques et suivi des candidatures Voomnet Formation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboard,
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center p-8 text-center">
      <p className="text-sm text-gray-600">{error.message}</p>
    </div>
  ),
});

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState("tous");
  const [selected, setSelected] = useState<Candidature | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["candidatures"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("candidatures")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Candidature[];
    },
  });

  const rows = data ?? [];

  const stats = useMemo(() => {
    const today = new Date().toDateString();
    return {
      total: rows.length,
      nouveaux: rows.filter((r) => r.statut === "nouveau").length,
      inscrits: rows.filter((r) => r.statut === "inscrit").length,
      aujourdhui: rows.filter((r) => new Date(r.created_at).toDateString() === today).length,
    };
  }, [rows]);

  const parPole = useMemo(() => {
    const counts: Record<string, number> = {};
    rows.forEach((r) => {
      counts[r.specialisation] = (counts[r.specialisation] ?? 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const filtered = rows.filter((r) => {
    const matchStatut = statutFilter === "tous" || r.statut === statutFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      `${r.nom} ${r.prenoms} ${r.email} ${r.telephone} ${r.ville ?? ""}`
        .toLowerCase()
        .includes(q);
    return matchStatut && matchSearch;
  });

  const updateStatut = async (id: string, statut: string) => {
    const { error } = await supabase.from("candidatures").update({ statut }).eq("id", id);
    if (!error) queryClient.invalidateQueries({ queryKey: ["candidatures"] });
  };

  const exportCsv = () => {
    const headers = [
      "Date",
      "Nom",
      "Prénoms",
      "Email",
      "Téléphone",
      "Ville",
      "Spécialisation",
      "Statut",
    ];
    const lines = filtered.map((r) =>
      [
        formatDate(r.created_at),
        r.nom,
        r.prenoms,
        r.email,
        r.telephone,
        r.ville ?? "",
        SPECIALISATION_LABELS[r.specialisation] ?? r.specialisation,
        r.statut,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[headers.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "candidatures.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-[#032b5f] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold">Tableau de bord des candidatures</h1>
            <p className="text-sm text-gray-300">Voomnet Formation — suivi des inscriptions</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportCsv}
              className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm font-bold"
            >
              Exporter en CSV
            </button>
            <button
              onClick={signOut}
              className="bg-[#7C3AED] hover:bg-[#6b21a8] px-4 py-2 rounded-xl text-sm font-bold"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total candidatures", value: stats.total },
            { label: "Nouvelles à traiter", value: stats.nouveaux },
            { label: "Inscrits", value: stats.inscrits },
            { label: "Reçues aujourd'hui", value: stats.aujourdhui },
          ].map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
            >
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-3xl font-extrabold text-[#032b5f] mt-2">{card.value}</p>
            </div>
          ))}
        </section>

        {parPole.length > 0 && (
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-[#032b5f] mb-4">Candidatures par spécialisation</h2>
            <div className="space-y-3">
              {parPole.map(([pole, count]) => (
                <div key={pole} className="flex items-center gap-4">
                  <span className="w-48 shrink-0 text-sm font-semibold text-gray-700">
                    {SPECIALISATION_LABELS[pole] ?? pole}
                  </span>
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#7C3AED] rounded-full"
                      style={{ width: `${(count / stats.total) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-sm font-bold text-[#032b5f]">{count}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="p-6 flex flex-wrap gap-3 items-center border-b border-gray-100">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un nom, e-mail, téléphone..."
              className="flex-1 min-w-[220px] px-4 py-2.5 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none text-sm"
            />
            <select
              value={statutFilter}
              onChange={(e) => setStatutFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-slate-50 text-sm"
            >
              <option value="tous">Tous les statuts</option>
              {STATUTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {isLoading && <p className="p-6 text-sm text-gray-500">Chargement...</p>}
          {error && (
            <p className="p-6 text-sm text-red-600">
              Accès refusé ou erreur de chargement. Votre compte doit disposer du rôle
              administrateur.
            </p>
          )}
          {!isLoading && !error && filtered.length === 0 && (
            <p className="p-6 text-sm text-gray-500">Aucune candidature pour le moment.</p>
          )}

          {filtered.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-gray-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Date</th>
                    <th className="px-6 py-3 font-semibold">Candidat</th>
                    <th className="px-6 py-3 font-semibold">Contact</th>
                    <th className="px-6 py-3 font-semibold">Spécialisation</th>
                    <th className="px-6 py-3 font-semibold">Statut</th>
                    <th className="px-6 py-3 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id} className="border-t border-gray-100 hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        {formatDate(r.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-[#032b5f]">
                          {r.nom} {r.prenoms}
                        </span>
                        <span className="block text-xs text-gray-500">{r.ville ?? "—"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="block">{r.email}</span>
                        <span className="block text-xs text-gray-500">{r.telephone}</span>
                      </td>
                      <td className="px-6 py-4">
                        {SPECIALISATION_LABELS[r.specialisation] ?? r.specialisation}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={r.statut}
                          onChange={(e) => updateStatut(r.id, e.target.value)}
                          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold"
                        >
                          {STATUTS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelected(r)}
                          className="text-[#7C3AED] font-bold hover:underline"
                        >
                          Détails
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selected && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-8 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-extrabold text-[#032b5f] mb-6">
              {selected.nom} {selected.prenoms}
            </h3>
            <dl className="space-y-3 text-sm">
              {[
                ["Date de naissance", selected.date_naissance],
                ["Lieu de naissance", selected.lieu_naissance],
                ["Nationalité", selected.nationalite],
                ["Niveau d'études", selected.niveau_etude],
                ["Sexe", selected.sexe === "M" ? "Masculin" : selected.sexe === "F" ? "Féminin" : null],
                ["Adresse", selected.adresse],
                ["Ville", selected.ville],
                ["E-mail", selected.email],
                ["Téléphone", selected.telephone],
                ["Téléphone secondaire", selected.telephone_secondaire],
                [
                  "Spécialisation",
                  SPECIALISATION_LABELS[selected.specialisation] ?? selected.specialisation,
                ],
                ["Statut", selected.statut],
                ["Reçue le", formatDate(selected.created_at)],
              ].map(([label, value]) => (
                <div key={label as string} className="flex justify-between gap-6 border-b border-gray-100 pb-2">
                  <dt className="text-gray-500">{label}</dt>
                  <dd className="font-semibold text-[#032b5f] text-right">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <button
              onClick={() => setSelected(null)}
              className="mt-6 w-full bg-[#032b5f] text-white py-3 rounded-xl font-bold"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

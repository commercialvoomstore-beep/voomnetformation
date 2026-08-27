import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Espace administrateur | Voomnet Formation" },
      {
        name: "description",
        content:
          "Connexion à l'espace administrateur Voomnet Formation pour consulter les candidatures reçues.",
      },
      { property: "og:title", content: "Espace administrateur | Voomnet Formation" },
      {
        property: "og:description",
        content: "Connexion sécurisée au tableau de bord des candidatures.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/admin" },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        await supabase.rpc("claim_admin");
        navigate({ to: "/admin" });
      } else {
        setMessage("Compte créé. Vérifiez votre e-mail puis connectez-vous.");
        setMode("signin");
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <h1 className="text-2xl font-extrabold text-[#032b5f] mb-1">Espace administrateur</h1>
        <p className="text-sm text-gray-500 mb-6">
          Accédez au tableau de bord des candidatures.
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none"
              placeholder="admin@voomnet.ci"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Mot de passe</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-slate-50 focus:bg-white focus:border-[#7C3AED] outline-none"
              placeholder="••••••••"
            />
          </div>

          {message && (
            <p className="text-sm text-[#7C3AED] bg-violet-50 rounded-xl px-4 py-3">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7C3AED] text-white py-3 rounded-xl font-bold uppercase tracking-wider hover:bg-[#6b21a8] transition-colors disabled:opacity-60"
          >
            {loading ? "Patientez..." : mode === "signin" ? "Se connecter" : "Créer le compte"}
          </button>
        </form>

        <button
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setMessage(null);
          }}
          className="mt-6 text-sm text-gray-500 hover:text-[#7C3AED] w-full text-center"
        >
          {mode === "signin"
            ? "Première connexion ? Créer le compte administrateur"
            : "J'ai déjà un compte — me connecter"}
        </button>
      </div>
    </div>
  );
}

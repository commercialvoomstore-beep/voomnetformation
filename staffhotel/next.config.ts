import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages essentiellement dynamiques (session, données en base) :
  // on garde le modèle de rendu classique pour le MVP.
  cacheComponents: false,
  // Le projet vit dans un sous-dossier d'un autre dépôt : on fixe la racine.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

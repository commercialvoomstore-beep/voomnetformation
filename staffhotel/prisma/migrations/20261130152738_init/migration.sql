-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CANDIDAT', 'EMPLOYEUR', 'CONSEILLER', 'ADMIN');

-- CreateEnum
CREATE TYPE "StatutCompte" AS ENUM ('EN_ATTENTE', 'ACTIF', 'SUSPENDU');

-- CreateEnum
CREATE TYPE "CanalVerification" AS ENUM ('SMS', 'EMAIL');

-- CreateEnum
CREATE TYPE "StatutVerification" AS ENUM ('NON_VERIFIE', 'EN_COURS', 'VERIFIE', 'REFUSE');

-- CreateEnum
CREATE TYPE "NiveauExperience" AS ENUM ('DEBUTANT', 'JUNIOR', 'CONFIRME', 'EXPERT');

-- CreateEnum
CREATE TYPE "Disponibilite" AS ENUM ('IMMEDIATE', 'SOUS_15_JOURS', 'SOUS_1_MOIS', 'EN_POSTE', 'NON_DISPONIBLE');

-- CreateEnum
CREATE TYPE "TypeDocument" AS ENUM ('CNI', 'PASSEPORT', 'CV', 'DIPLOME', 'ATTESTATION_TRAVAIL', 'CASIER_JUDICIAIRE', 'CERTIFICAT_MEDICAL', 'PHOTO', 'AUTRE');

-- CreateEnum
CREATE TYPE "StatutControleDocument" AS ENUM ('A_CONTROLER', 'VALIDE', 'REFUSE');

-- CreateEnum
CREATE TYPE "TypeEtablissement" AS ENUM ('HOTEL', 'RESTAURANT', 'TRAITEUR', 'EVENEMENTIEL', 'BAR_LOUNGE', 'RESIDENCE_HOTELIERE', 'AUTRE');

-- CreateEnum
CREATE TYPE "StatutValidation" AS ENUM ('EN_ATTENTE', 'VALIDE', 'REFUSE');

-- CreateEnum
CREATE TYPE "TypeContrat" AS ENUM ('CDI', 'CDD', 'STAGE', 'EXTRA');

-- CreateEnum
CREATE TYPE "Urgence" AS ENUM ('NORMALE', 'URGENTE');

-- CreateEnum
CREATE TYPE "StatutPipeline" AS ENUM ('DEMANDE_RECUE', 'VALIDEE', 'RECHERCHE_EN_COURS', 'CANDIDATS_PROPOSES', 'ENTRETIEN_PLANIFIE', 'ENTRETIEN_EFFECTUE', 'OFFRE_FAITE', 'PLACEMENT_CONFIRME', 'PERIODE_ESSAI', 'PLACEMENT_DEFINITIF', 'CLOTURE');

-- CreateEnum
CREATE TYPE "StatutProposition" AS ENUM ('PRESELECTIONNE', 'PROPOSE', 'ACCORDE', 'ENTRETIEN_PLANIFIE', 'ENTRETIEN_EFFECTUE', 'OFFRE_FAITE', 'RETENU', 'ECARTE_PAR_EMPLOYEUR', 'RETIRE_PAR_AGENCE', 'DESISTEMENT_CANDIDAT');

-- CreateEnum
CREATE TYPE "StatutCandidature" AS ENUM ('ENVOYEE', 'EN_ETUDE', 'PRESELECTIONNEE', 'NON_RETENUE', 'RETIREE');

-- CreateEnum
CREATE TYPE "ResultatEntretien" AS ENUM ('EN_ATTENTE', 'FAVORABLE', 'DEFAVORABLE', 'ABSENT');

-- CreateEnum
CREATE TYPE "StatutPlacement" AS ENUM ('CONFIRME', 'PERIODE_ESSAI', 'DEFINITIF', 'ROMPU_PERIODE_ESSAI', 'TERMINE');

-- CreateEnum
CREATE TYPE "StatutFacture" AS ENUM ('A_PAYER', 'PAYEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "MoyenPaiement" AS ENUM ('WAVE', 'ORANGE_MONEY', 'MTN_MOMO', 'MOOV_MONEY', 'VIREMENT', 'ESPECES', 'CHEQUE');

-- CreateEnum
CREATE TYPE "TypeNotification" AS ENUM ('COMPTE_VALIDE', 'PROFIL_VERIFIE', 'NOUVELLE_DEMANDE', 'CANDIDAT_PROPOSE', 'COORDONNEES_ACCORDEES', 'ENTRETIEN_PLANIFIE', 'PLACEMENT_CONFIRME', 'NOUVELLE_OFFRE', 'CANDIDATURE_MISE_A_JOUR', 'SYSTEME');

-- CreateTable
CREATE TABLE "metiers" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "description" TEXT,
    "icone" TEXT,
    "ordre" INTEGER NOT NULL DEFAULT 0,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "metiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "villes" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "ordre" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "villes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quartiers" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "ville_id" TEXT NOT NULL,

    CONSTRAINT "quartiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "telephone" TEXT,
    "email" TEXT,
    "mot_de_passe_hash" TEXT NOT NULL,
    "statut" "StatutCompte" NOT NULL DEFAULT 'EN_ATTENTE',
    "telephone_verifie" TIMESTAMP(3),
    "email_verifie" TIMESTAMP(3),
    "derniere_connexion" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "codes_verification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "canal" "CanalVerification" NOT NULL,
    "code_hash" TEXT NOT NULL,
    "tentatives" INTEGER NOT NULL DEFAULT 0,
    "expire_at" TIMESTAMP(3) NOT NULL,
    "utilise_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "codes_verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conseillers" (
    "user_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "photo_url" TEXT,

    CONSTRAINT "conseillers_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "candidats" (
    "user_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "sexe" TEXT,
    "date_naissance" DATE,
    "photo_url" TEXT,
    "ville_id" TEXT,
    "quartier_id" TEXT,
    "niveau" "NiveauExperience",
    "langues" TEXT[],
    "competences" TEXT[],
    "disponibilite" "Disponibilite" NOT NULL DEFAULT 'IMMEDIATE',
    "types_contrat" "TypeContrat"[],
    "telephone_contact" TEXT,
    "whatsapp" TEXT,
    "pretention_salariale" INTEGER,
    "presentation" TEXT,
    "etape_profil" INTEGER NOT NULL DEFAULT 1,
    "taux_completion" INTEGER NOT NULL DEFAULT 0,
    "statut_verification" "StatutVerification" NOT NULL DEFAULT 'NON_VERIFIE',
    "date_verification" TIMESTAMP(3),
    "verifie_par_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "candidats_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "experiences" (
    "id" TEXT NOT NULL,
    "candidat_id" TEXT NOT NULL,
    "metier_id" TEXT,
    "poste" TEXT NOT NULL,
    "etablissement" TEXT NOT NULL,
    "ville" TEXT,
    "date_debut" DATE NOT NULL,
    "date_fin" DATE,
    "description" TEXT,
    "reference_nom" TEXT,
    "reference_telephone" TEXT,
    "reference_verifiee" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formations" (
    "id" TEXT NOT NULL,
    "candidat_id" TEXT NOT NULL,
    "intitule" TEXT NOT NULL,
    "etablissement" TEXT NOT NULL,
    "annee" INTEGER,
    "diplome_obtenu" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "formations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "candidat_id" TEXT NOT NULL,
    "type" "TypeDocument" NOT NULL,
    "nom_fichier" TEXT NOT NULL,
    "fichier_url" TEXT NOT NULL,
    "taille_octets" INTEGER NOT NULL,
    "mime_type" TEXT NOT NULL,
    "statut_controle" "StatutControleDocument" NOT NULL DEFAULT 'A_CONTROLER',
    "motif_refus" TEXT,
    "controle_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employeurs" (
    "user_id" TEXT NOT NULL,
    "nom_etablissement" TEXT NOT NULL,
    "type" "TypeEtablissement" NOT NULL,
    "logo_url" TEXT,
    "description" TEXT,
    "adresse" TEXT,
    "ville_id" TEXT,
    "quartier_id" TEXT,
    "rccm" TEXT,
    "contact_nom" TEXT NOT NULL,
    "contact_fonction" TEXT,
    "contact_telephone" TEXT NOT NULL,
    "contact_email" TEXT,
    "statut_validation" "StatutValidation" NOT NULL DEFAULT 'EN_ATTENTE',
    "motif_refus" TEXT,
    "valide_at" TIMESTAMP(3),
    "valide_par_id" TEXT,
    "taux_commission" DECIMAL(5,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employeurs_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "demandes_personnel" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "employeur_id" TEXT NOT NULL,
    "metier_id" TEXT NOT NULL,
    "intitule" TEXT NOT NULL,
    "nombre_postes" INTEGER NOT NULL DEFAULT 1,
    "contrat" "TypeContrat" NOT NULL,
    "duree_contrat" TEXT,
    "ville_id" TEXT NOT NULL,
    "quartier_id" TEXT,
    "horaires" TEXT,
    "salaire_min" INTEGER,
    "salaire_max" INTEGER,
    "avantages" TEXT[],
    "description" TEXT,
    "profil_recherche" TEXT,
    "date_debut_souhaitee" DATE,
    "urgence" "Urgence" NOT NULL DEFAULT 'NORMALE',
    "statut" "StatutPipeline" NOT NULL DEFAULT 'DEMANDE_RECUE',
    "statut_change_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publiee" BOOLEAN NOT NULL DEFAULT false,
    "publiee_at" TIMESTAMP(3),
    "conseiller_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "demandes_personnel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidatures" (
    "id" TEXT NOT NULL,
    "demande_id" TEXT NOT NULL,
    "candidat_id" TEXT NOT NULL,
    "statut" "StatutCandidature" NOT NULL DEFAULT 'ENVOYEE',
    "message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "candidatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "propositions" (
    "id" TEXT NOT NULL,
    "demande_id" TEXT NOT NULL,
    "candidat_id" TEXT NOT NULL,
    "conseiller_id" TEXT NOT NULL,
    "candidature_id" TEXT,
    "statut" "StatutProposition" NOT NULL DEFAULT 'PRESELECTIONNE',
    "accorde_at" TIMESTAMP(3),
    "accorde_par_id" TEXT,
    "motif_ecart" TEXT,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "propositions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entretiens" (
    "id" TEXT NOT NULL,
    "proposition_id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "lieu" TEXT NOT NULL,
    "modalite" TEXT,
    "resultat" "ResultatEntretien" NOT NULL DEFAULT 'EN_ATTENTE',
    "commentaire" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "entretiens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "placements" (
    "id" TEXT NOT NULL,
    "proposition_id" TEXT NOT NULL,
    "date_debut" DATE NOT NULL,
    "salaire_convenu" INTEGER NOT NULL,
    "statut" "StatutPlacement" NOT NULL DEFAULT 'CONFIRME',
    "fin_periode_essai" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "placements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historique_statuts" (
    "id" TEXT NOT NULL,
    "entite" TEXT NOT NULL,
    "demande_id" TEXT,
    "proposition_id" TEXT,
    "placement_id" TEXT,
    "ancien_statut" TEXT,
    "nouveau_statut" TEXT NOT NULL,
    "auteur_id" TEXT NOT NULL,
    "commentaire" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historique_statuts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "factures" (
    "id" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "placement_id" TEXT NOT NULL,
    "montant" INTEGER NOT NULL,
    "tva" INTEGER NOT NULL DEFAULT 0,
    "statut" "StatutFacture" NOT NULL DEFAULT 'A_PAYER',
    "moyen_paiement" "MoyenPaiement",
    "reference_paiement" TEXT,
    "date_emission" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date_echeance" TIMESTAMP(3),
    "payee_at" TIMESTAMP(3),

    CONSTRAINT "factures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "TypeNotification" NOT NULL,
    "titre" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "lien" TEXT,
    "lu" BOOLEAN NOT NULL DEFAULT false,
    "email_envoye" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notes_internes" (
    "id" TEXT NOT NULL,
    "conseiller_id" TEXT NOT NULL,
    "candidat_id" TEXT,
    "demande_id" TEXT,
    "contenu" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notes_internes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_activite" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "action" TEXT NOT NULL,
    "cible_type" TEXT,
    "cible_id" TEXT,
    "details" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journal_activite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CandidatToMetier" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_CandidatToMetier_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "metiers_slug_key" ON "metiers"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "villes_nom_key" ON "villes"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "quartiers_ville_id_nom_key" ON "quartiers"("ville_id", "nom");

-- CreateIndex
CREATE UNIQUE INDEX "users_telephone_key" ON "users"("telephone");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_statut_idx" ON "users"("role", "statut");

-- CreateIndex
CREATE INDEX "codes_verification_user_id_idx" ON "codes_verification"("user_id");

-- CreateIndex
CREATE INDEX "candidats_statut_verification_idx" ON "candidats"("statut_verification");

-- CreateIndex
CREATE INDEX "candidats_ville_id_quartier_id_idx" ON "candidats"("ville_id", "quartier_id");

-- CreateIndex
CREATE INDEX "experiences_candidat_id_idx" ON "experiences"("candidat_id");

-- CreateIndex
CREATE INDEX "formations_candidat_id_idx" ON "formations"("candidat_id");

-- CreateIndex
CREATE INDEX "documents_candidat_id_type_idx" ON "documents"("candidat_id", "type");

-- CreateIndex
CREATE INDEX "employeurs_statut_validation_idx" ON "employeurs"("statut_validation");

-- CreateIndex
CREATE UNIQUE INDEX "demandes_personnel_reference_key" ON "demandes_personnel"("reference");

-- CreateIndex
CREATE INDEX "demandes_personnel_statut_idx" ON "demandes_personnel"("statut");

-- CreateIndex
CREATE INDEX "demandes_personnel_employeur_id_statut_idx" ON "demandes_personnel"("employeur_id", "statut");

-- CreateIndex
CREATE INDEX "demandes_personnel_publiee_metier_id_ville_id_idx" ON "demandes_personnel"("publiee", "metier_id", "ville_id");

-- CreateIndex
CREATE INDEX "candidatures_candidat_id_idx" ON "candidatures"("candidat_id");

-- CreateIndex
CREATE UNIQUE INDEX "candidatures_demande_id_candidat_id_key" ON "candidatures"("demande_id", "candidat_id");

-- CreateIndex
CREATE UNIQUE INDEX "propositions_candidature_id_key" ON "propositions"("candidature_id");

-- CreateIndex
CREATE INDEX "propositions_candidat_id_idx" ON "propositions"("candidat_id");

-- CreateIndex
CREATE UNIQUE INDEX "propositions_demande_id_candidat_id_key" ON "propositions"("demande_id", "candidat_id");

-- CreateIndex
CREATE INDEX "entretiens_proposition_id_idx" ON "entretiens"("proposition_id");

-- CreateIndex
CREATE INDEX "entretiens_date_idx" ON "entretiens"("date");

-- CreateIndex
CREATE UNIQUE INDEX "placements_proposition_id_key" ON "placements"("proposition_id");

-- CreateIndex
CREATE INDEX "placements_statut_idx" ON "placements"("statut");

-- CreateIndex
CREATE INDEX "historique_statuts_demande_id_created_at_idx" ON "historique_statuts"("demande_id", "created_at");

-- CreateIndex
CREATE INDEX "historique_statuts_proposition_id_created_at_idx" ON "historique_statuts"("proposition_id", "created_at");

-- CreateIndex
CREATE INDEX "historique_statuts_placement_id_created_at_idx" ON "historique_statuts"("placement_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "factures_numero_key" ON "factures"("numero");

-- CreateIndex
CREATE INDEX "factures_statut_idx" ON "factures"("statut");

-- CreateIndex
CREATE INDEX "notifications_user_id_lu_created_at_idx" ON "notifications"("user_id", "lu", "created_at");

-- CreateIndex
CREATE INDEX "notes_internes_candidat_id_idx" ON "notes_internes"("candidat_id");

-- CreateIndex
CREATE INDEX "notes_internes_demande_id_idx" ON "notes_internes"("demande_id");

-- CreateIndex
CREATE INDEX "journal_activite_user_id_created_at_idx" ON "journal_activite"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "journal_activite_cible_type_cible_id_idx" ON "journal_activite"("cible_type", "cible_id");

-- CreateIndex
CREATE INDEX "_CandidatToMetier_B_index" ON "_CandidatToMetier"("B");

-- AddForeignKey
ALTER TABLE "quartiers" ADD CONSTRAINT "quartiers_ville_id_fkey" FOREIGN KEY ("ville_id") REFERENCES "villes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "codes_verification" ADD CONSTRAINT "codes_verification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conseillers" ADD CONSTRAINT "conseillers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_ville_id_fkey" FOREIGN KEY ("ville_id") REFERENCES "villes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_quartier_id_fkey" FOREIGN KEY ("quartier_id") REFERENCES "quartiers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_verifie_par_id_fkey" FOREIGN KEY ("verifie_par_id") REFERENCES "conseillers"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_candidat_id_fkey" FOREIGN KEY ("candidat_id") REFERENCES "candidats"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_metier_id_fkey" FOREIGN KEY ("metier_id") REFERENCES "metiers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "formations" ADD CONSTRAINT "formations_candidat_id_fkey" FOREIGN KEY ("candidat_id") REFERENCES "candidats"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_candidat_id_fkey" FOREIGN KEY ("candidat_id") REFERENCES "candidats"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employeurs" ADD CONSTRAINT "employeurs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employeurs" ADD CONSTRAINT "employeurs_ville_id_fkey" FOREIGN KEY ("ville_id") REFERENCES "villes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employeurs" ADD CONSTRAINT "employeurs_quartier_id_fkey" FOREIGN KEY ("quartier_id") REFERENCES "quartiers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employeurs" ADD CONSTRAINT "employeurs_valide_par_id_fkey" FOREIGN KEY ("valide_par_id") REFERENCES "conseillers"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandes_personnel" ADD CONSTRAINT "demandes_personnel_employeur_id_fkey" FOREIGN KEY ("employeur_id") REFERENCES "employeurs"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandes_personnel" ADD CONSTRAINT "demandes_personnel_metier_id_fkey" FOREIGN KEY ("metier_id") REFERENCES "metiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandes_personnel" ADD CONSTRAINT "demandes_personnel_ville_id_fkey" FOREIGN KEY ("ville_id") REFERENCES "villes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandes_personnel" ADD CONSTRAINT "demandes_personnel_quartier_id_fkey" FOREIGN KEY ("quartier_id") REFERENCES "quartiers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandes_personnel" ADD CONSTRAINT "demandes_personnel_conseiller_id_fkey" FOREIGN KEY ("conseiller_id") REFERENCES "conseillers"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_demande_id_fkey" FOREIGN KEY ("demande_id") REFERENCES "demandes_personnel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_candidat_id_fkey" FOREIGN KEY ("candidat_id") REFERENCES "candidats"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_demande_id_fkey" FOREIGN KEY ("demande_id") REFERENCES "demandes_personnel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_candidat_id_fkey" FOREIGN KEY ("candidat_id") REFERENCES "candidats"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_conseiller_id_fkey" FOREIGN KEY ("conseiller_id") REFERENCES "conseillers"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_candidature_id_fkey" FOREIGN KEY ("candidature_id") REFERENCES "candidatures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "propositions" ADD CONSTRAINT "propositions_accorde_par_id_fkey" FOREIGN KEY ("accorde_par_id") REFERENCES "conseillers"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entretiens" ADD CONSTRAINT "entretiens_proposition_id_fkey" FOREIGN KEY ("proposition_id") REFERENCES "propositions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "placements" ADD CONSTRAINT "placements_proposition_id_fkey" FOREIGN KEY ("proposition_id") REFERENCES "propositions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique_statuts" ADD CONSTRAINT "historique_statuts_demande_id_fkey" FOREIGN KEY ("demande_id") REFERENCES "demandes_personnel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique_statuts" ADD CONSTRAINT "historique_statuts_proposition_id_fkey" FOREIGN KEY ("proposition_id") REFERENCES "propositions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique_statuts" ADD CONSTRAINT "historique_statuts_placement_id_fkey" FOREIGN KEY ("placement_id") REFERENCES "placements"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historique_statuts" ADD CONSTRAINT "historique_statuts_auteur_id_fkey" FOREIGN KEY ("auteur_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "factures" ADD CONSTRAINT "factures_placement_id_fkey" FOREIGN KEY ("placement_id") REFERENCES "placements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notes_internes" ADD CONSTRAINT "notes_internes_conseiller_id_fkey" FOREIGN KEY ("conseiller_id") REFERENCES "conseillers"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notes_internes" ADD CONSTRAINT "notes_internes_candidat_id_fkey" FOREIGN KEY ("candidat_id") REFERENCES "candidats"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notes_internes" ADD CONSTRAINT "notes_internes_demande_id_fkey" FOREIGN KEY ("demande_id") REFERENCES "demandes_personnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_activite" ADD CONSTRAINT "journal_activite_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CandidatToMetier" ADD CONSTRAINT "_CandidatToMetier_A_fkey" FOREIGN KEY ("A") REFERENCES "candidats"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CandidatToMetier" ADD CONSTRAINT "_CandidatToMetier_B_fkey" FOREIGN KEY ("B") REFERENCES "metiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

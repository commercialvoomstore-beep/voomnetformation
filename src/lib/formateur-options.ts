export const FORMATEUR_PAYS = [
  "Côte d'Ivoire",
  "Bénin",
  "Burkina Faso",
  "Cap-Vert",
  "Gambie",
  "Ghana",
  "Guinée",
  "Guinée-Bissau",
  "Libéria",
  "Mali",
  "Mauritanie",
  "Niger",
  "Nigeria",
  "Sénégal",
  "Sierra Leone",
  "Togo",
] as const;
export const FORMATEUR_DOMAINES = [
  "Hébergement",
  "Restauration",
  "Barman",
  "Réception / Réservation",
  "Langues & Communication",
  "Management",
] as const;
export const FORMATEUR_MODES = ["Présentiel", "Distanciel", "Les deux"] as const;

// Optional uploads, kept small so the team email with attachments stays under Microsoft's 4 MB sendMail limit.
export const MAX_FILE_BYTES = 1.5 * 1024 * 1024;

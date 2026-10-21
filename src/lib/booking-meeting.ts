/** Customer-facing instructions must use additionalInformation, not staff-only serviceNotes. */
export const inPersonBooking = {
  isLocationOnline: false,
  additionalInformation: "Ce rendez-vous se déroulera en présentiel, et non en ligne. Aucun lien de visioconférence n’est nécessaire. Pour confirmer le lieu de rendez-vous avant votre déplacement, contactez contact@voomnetformation.ci.",
  serviceLocation: { displayName: "Rendez-vous en présentiel — VOOMNET FORMATION" },
} as const;
import { VOOMNET_ADDRESS, VOOMNET_MAPS_URL } from "./booking-document";

/** Customer-facing instructions must use additionalInformation, not staff-only serviceNotes. */
export const inPersonBooking = {
  isLocationOnline: false,
  additionalInformation: `Ce rendez-vous se déroulera en présentiel, et non en ligne. Aucun lien de visioconférence n’est nécessaire.\nLieu : VOOMNET FORMATION — ${VOOMNET_ADDRESS}\nItinéraire Google Maps : ${VOOMNET_MAPS_URL}\nPour toute question avant votre déplacement, contactez contact@voomnetformation.ci.`,
  serviceLocation: { displayName: `VOOMNET FORMATION — ${VOOMNET_ADDRESS}` },
} as const;
import { verifierBaseDeTest } from "./outils.mjs";

// Avant tout test : refuser de tourner sur une base qui n'est pas jetable.
export default function preparation() {
  verifierBaseDeTest();
}

import {
  BedDouble,
  Briefcase,
  CakeSlice,
  ChefHat,
  ClipboardCheck,
  ConciergeBell,
  Crown,
  Luggage,
  Martini,
  Soup,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

const ICONES: Record<string, LucideIcon> = {
  UtensilsCrossed,
  ChefHat,
  ConciergeBell,
  BedDouble,
  ClipboardCheck,
  Martini,
  Soup,
  CakeSlice,
  Crown,
  Luggage,
};

export function MetierIcone({ nom, className }: { nom?: string | null; className?: string }) {
  const Icone = (nom && ICONES[nom]) || Briefcase;
  return <Icone className={className} aria-hidden />;
}

import { EnTetePublic } from "@/components/layout/EnTetePublic";
import { PiedDePagePublic } from "@/components/layout/PiedDePage";
import { WhatsAppFlottant } from "@/components/layout/WhatsApp";

export default function LayoutPublic({ children }: { children: React.ReactNode }) {
  return (
    <>
      <EnTetePublic />
      <main>{children}</main>
      <PiedDePagePublic />
      <WhatsAppFlottant />
    </>
  );
}

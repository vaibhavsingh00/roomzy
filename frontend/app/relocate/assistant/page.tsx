import Link from "next/link";
import { RelocationChat } from "@/components/relocate/RelocationChat";
import { SectionLabel } from "@/components/ui/SectionLabel";

export default function RelocationAssistantPage() {
  return (
    <div className="bg-ink min-h-screen pt-24 pb-24">
      <div className="editorial-container max-w-3xl">
        <Link href="/relocate" className="text-mist text-sm hover:text-gold">
          ← Remote search
        </Link>
        <SectionLabel>AI relocation</SectionLabel>
        <h1 className="font-display text-display-md text-snow mt-2 mb-2">
          Relocation assistant
        </h1>
        <p className="text-mist mb-8">
          Best areas, average rent, metro, safety, and PG picks — before you pack.
        </p>
        <RelocationChat />
      </div>
    </div>
  );
}

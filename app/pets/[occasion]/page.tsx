import { Suspense } from "react";
import { notFound } from "next/navigation";
import PetsPage from "@/components/PetsPage";
import { getOccasion, occasionsFor } from "@/lib/occasions";

/** /pets/birthday, /pets/christmas, ...: the pet page with that occasion chosen. */
export function generateStaticParams() {
  return occasionsFor("pet").map((o) => ({ occasion: o.id }));
}

export default function PetsOccasion({ params }: PageProps<"/pets/[occasion]">) {
  // Every occasion is prerendered; the plain pet page is only a placeholder for the URL lookup.
  return (
    <Suspense fallback={<PetsPage />}>
      <WithOccasion params={params} />
    </Suspense>
  );
}

async function WithOccasion({ params }: Pick<PageProps<"/pets/[occasion]">, "params">) {
  const occasion = getOccasion((await params).occasion, "pet");
  if (!occasion) notFound();
  return <PetsPage occasion={occasion} />;
}

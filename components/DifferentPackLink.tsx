import Link from "next/link";

/** Back to the packs. The photo stays in this tab (lib/keptPhoto.ts), so any pack can be made from it in one tap. */
export default function DifferentPackLink({ packId }: { packId: string }) {
  return (
    <Link href={`/action-figure/${packId}#more-packs`} className="block text-center text-sm font-bold underline underline-offset-4">
      Try a different pack
    </Link>
  );
}

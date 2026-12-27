import type { PackExamples } from "@/lib/packExamples";
import type { AccessoryPack } from "@/lib/presets";
import { PackArtwork } from "./CollectorCard";

export default function PackShowcase({ pack, example }: { pack: AccessoryPack; example: PackExamples[string] }) {
  return (
    <div className="showcase">
      <div className="pack-stage cursor-default touch-auto" role="img" aria-label={`Example of the ${pack.label} pack`}>
        <PackArtwork pack={pack} example={example} />
      </div>
    </div>
  );
}

import PackGallery from "@/components/figure/PackGallery";
import { getPackExamples } from "@/lib/packExamples";

export default function ActionFigurePage() {
  return <PackGallery examples={getPackExamples()} />;
}

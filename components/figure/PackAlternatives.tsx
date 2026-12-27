import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PackExamples } from "@/lib/packExamples";
import { PRESETS } from "@/lib/presets";
import CollectorCard, { boxes } from "./CollectorCard";
import { useDragScroll } from "./packShared";

type Props = {
  current: string;
  examples: PackExamples;
  onChoose: (id: string) => void;
};

export default function PackAlternatives({ current, examples, onChoose }: Props) {
  const strip = useDragScroll<HTMLDivElement>();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    const update = () => {
      setAtStart(row.scrollLeft <= 1);
      setAtEnd(row.scrollWidth - row.clientWidth - row.scrollLeft <= 1);
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [strip]);

  function scroll(direction: number) {
    const row = strip.current;
    if (!row) return;
    const step = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
    const count = Math.round(row.clientWidth / step);
    row.scrollBy({ left: direction * count * step, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <section id="more-packs" aria-labelledby="alternatives" className="mt-10 scroll-mt-20 max-md:hidden">
      <div className="flex items-center gap-2">
        <h2 id="alternatives" className="mr-auto font-display text-base sm:text-xl">Try another pack</h2>
        {[
          { step: -1, label: "Earlier packs", Icon: ChevronLeft, disabled: atStart },
          { step: 1, label: "More packs", Icon: ChevronRight, disabled: atEnd },
        ].map(({ step, label, Icon, disabled }) => (
          <button
            key={step}
            type="button"
            aria-label={label}
            aria-disabled={disabled}
            onClick={() => !disabled && scroll(step)}
            className="grid size-11 place-items-center rounded-full border border-ink/10 bg-white/80 shadow-sm hover:bg-white aria-disabled:cursor-default aria-disabled:text-ink/35"
          >
            <Icon size={18} aria-hidden />
          </button>
        ))}
      </div>
      <div ref={strip} className="pack-strip">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`pack-option collector-${boxes[item.id][1]}`}
            aria-pressed={item.id === current}
            onClick={() => onChoose(item.id)}
            onFocus={({ currentTarget: card }) => {
              if (!card.matches(":focus-visible")) return;
              const bounds = strip.current?.getBoundingClientRect();
              const { left, right } = card.getBoundingClientRect();
              if (bounds && (left < bounds.left - 1 || right > bounds.right + 1)) {
                strip.current?.scrollBy({ left: left - bounds.left, behavior: "instant" });
              }
            }}
          >
            <span className="pack-thumb"><CollectorCard pack={item} src={examples[item.id]?.box} /></span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

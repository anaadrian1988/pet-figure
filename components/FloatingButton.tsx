import type { ReactNode } from "react";

/**
 * A page's one main button, held at the bottom of the screen: as wide as the screen on phones, within reach of the
 * thumb, and floating in the middle from `sm`.
 */
export default function FloatingButton({ visible = true, onClick, children }: { visible?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <div data-visible={visible}
      className="invisible pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pt-7 max-sm:bg-linear-to-t from-cream from-65% to-transparent sm:pb-6 pb-[max(12px,env(safe-area-inset-bottom))] opacity-0 transition-[opacity,visibility] duration-150 ease-out in-data-returned:transition-none data-[visible=true]:visible data-[visible=true]:opacity-100 motion-reduce:transition-none">
      <button type="button" aria-haspopup="dialog" onClick={onClick}
        className="btn-tint pointer-events-auto mx-auto flex h-[58px] w-full items-center justify-center rounded-full bg-toy-red font-display text-base text-white sm:h-[52px] sm:w-56 sm:text-[15px] sm:shadow-[0_2px_5px_#14141424,0_12px_28px_#14141438]">
        {children}
      </button>
    </div>
  );
}

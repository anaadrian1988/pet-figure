import { useEffect, type RefObject } from "react";

/**
 * Stops the page behind an open dialog from scrolling, with the desktop scrollbar kept in place.
 * The native backdrop targets the dialog itself, while the contents of a tall dialog can still scroll.
 * Mark a part that scrolls on its own inside the dialog with `data-scrolls`.
 */
export function useHoldPage(dialog: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const picker = dialog.current;
    if (!picker) return;
    const holdPage = (event: WheelEvent | TouchEvent) => {
      if ("touches" in event ? event.touches.length > 1 : event.ctrlKey) return;
      const target = event.target as Element;
      // A window opened on top of this one takes care of itself.
      const top = target.closest("dialog");
      if (top && top !== picker) return;
      const scroller = target.closest("[data-scrolls]") ?? picker;
      if (target !== picker && picker.contains(target) && scroller.scrollHeight > scroller.clientHeight) return;
      if (event.cancelable) event.preventDefault();
    };
    const release = () => {
      document.removeEventListener("wheel", holdPage);
      document.removeEventListener("touchmove", holdPage);
    };
    const sync = () => {
      if (!picker.open) return release();
      document.addEventListener("wheel", holdPage, { passive: false });
      document.addEventListener("touchmove", holdPage, { passive: false });
    };
    const observer = new MutationObserver(sync);
    observer.observe(picker, { attributeFilter: ["open"] });
    sync();
    return () => {
      observer.disconnect();
      release();
    };
  }, [dialog]);
}

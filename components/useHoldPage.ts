import { useEffect, type RefObject } from "react";

/**
 * Stops the page behind an open dialog from scrolling, with the desktop scrollbar kept in place.
 * The native backdrop targets the dialog itself, while the contents of a tall dialog can still scroll.
 */
export function useHoldPage(dialog: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const picker = dialog.current;
    if (!picker) return;
    const holdPage = (event: WheelEvent | TouchEvent) => {
      if ("touches" in event ? event.touches.length > 1 : event.ctrlKey) return;
      if (event.target !== picker && picker.contains(event.target as Node) && picker.scrollHeight > picker.clientHeight) return;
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

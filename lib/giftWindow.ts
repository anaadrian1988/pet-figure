import type { SyntheticEvent } from "react";

/**
 * Opens and closes every window of the site: the ones with `.gift-window` (NewDesignPicker.css), the cart and the legal
 * texts. Always use these, never showModal() or close(), or the window appears or goes at once.
 */

/** Starts the motion only when the window is laid out. Otherwise most of it is over before Safari shows the first frame. */
export function openWindow(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) return;
  dialog.dataset.opening = "";
  dialog.showModal();
  requestAnimationFrame(() => requestAnimationFrame(() => delete dialog.dataset.opening));
}

/** Fades first and only then really closes. CSS alone can't do this in Safari, which takes a closing window away at once. */
export async function closeWindow(dialog: HTMLDialogElement | null) {
  if (!dialog?.open || "closing" in dialog.dataset) return;
  dialog.dataset.closing = "";
  // Nothing to wait for with reduced motion. The limit is for a browser too busy to draw: a window always closes.
  await Promise.race([
    Promise.allSettled(dialog.getAnimations().map(({ finished }) => finished)),
    new Promise((done) => setTimeout(done, 500)),
  ]);
  dialog.close();
  delete dialog.dataset.closing;
}

/** For a window's onCancel: Escape closes it like its X. A file picker inside the window sends the same event, and closes nothing. */
export function closeOnEscape(event: SyntheticEvent<HTMLDialogElement>, close: (dialog: HTMLDialogElement) => void = closeWindow) {
  if (event.target !== event.currentTarget) return;
  event.preventDefault();
  close(event.currentTarget);
}

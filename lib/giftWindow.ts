/**
 * Opens and closes the windows with `.gift-window` (NewDesignPicker.css). Always use these two, never showModal() or
 * close(), or the window appears or goes at once.
 */

/** Starts the fade only when the window is laid out. Otherwise most of it is over before Safari shows the first frame. */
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
  // Nothing to wait for with reduced motion, or when the page goes away in the meantime.
  await Promise.allSettled(dialog.getAnimations().map(({ finished }) => finished));
  dialog.close();
  delete dialog.dataset.closing;
}

/** The photos a visitor can add, the same for every product. */
export const PHOTO_TYPES = "image/jpeg,image/png,image/webp,image/heic,image/heif";
const MAX_BYTES = 25 * 1024 * 1024;

/** What is wrong with the chosen file, in words for the visitor, or null when it can be used. */
export function photoProblem(file: File) {
  if (!file.type.startsWith("image/")) return "Choose a JPG, PNG, WebP or HEIC photo.";
  if (file.size > MAX_BYTES) return "Choose a photo under 25 MB.";
  return null;
}

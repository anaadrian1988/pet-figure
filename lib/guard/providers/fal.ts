import "server-only";
import { fal } from "@fal-ai/client";
import { UnsafeContentError } from "../errors";

fal.config({ credentials: process.env.FAL_KEY });

/** fal deletes its copies of the visitor's photo and of the result after an hour; we save the result ourselves right away. */
const FAL_COPIES = { expiresIn: "1h" } as const;

type FalImageOutput = { images: { url: string }[]; has_nsfw_concepts?: boolean[] };

export type EditImageInput = {
  model: string;
  prompt: string;
  photo: Blob;
  imageSize: { width: number; height: number };
};

/**
 * fal calls. Only reachable through guardedCall (see lib/guard/index.ts); the safety checker is
 * always on here, and a flagged result throws UnsafeContentError instead of returning an image.
 */
export const falProvider = {
  /** Edits a photo with an image-edit model; returns the generated PNG. */
  async editImage({ model, prompt, photo, imageSize }: EditImageInput): Promise<Buffer> {
    const photoUrl = await fal.storage.upload(photo, { lifecycle: FAL_COPIES });
    const result = await fal.subscribe(model, {
      input: {
        prompt,
        image_urls: [photoUrl],
        image_size: imageSize,
        output_format: "png",
        num_images: 1,
        enable_safety_checker: true,
        // Use our prompt as written; fal would otherwise rewrite it.
        enable_prompt_expansion: false,
      },
      storageSettings: FAL_COPIES,
    });
    const output = result.data as FalImageOutput;
    const imageUrl = output.images?.[0]?.url;
    if (!imageUrl) throw new Error("fal returned no image");
    if (output.has_nsfw_concepts?.[0]) throw new UnsafeContentError();

    const res = await fetch(imageUrl);
    if (!res.ok) throw new Error(`Failed to download generated image: ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  },
};

export type FalProvider = typeof falProvider;

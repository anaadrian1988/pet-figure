const base = "font-display tracking-[-.01em] md:text-[22px]/[1.2]";

/** A page's own title. Never bigger than the logo above it, and in one colour, so it doesn't read as a second logo. */
export const pageTitle = `${base} text-[17px]/[1.2]`;

/** The same title on the choosing steps. Phones: on one line with Back, and out of its way. */
export const stepTitle = `${base} text-[clamp(14px,4.5vw,17px)]/[1.2] max-md:pointer-events-none max-md:absolute max-md:inset-x-0 max-md:top-0 max-md:grid max-md:h-11 max-md:place-items-center`;

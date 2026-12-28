import { useRouter } from "next/navigation";
import { backTo, knowsEarlierPages } from "./backTo";

/** Returns visitors to where they were, or to `fallback` when they came straight to this page. */
export function useGoBack(fallback: string) {
  const router = useRouter();
  return () => {
    // Changing a gift belongs to the cart, so the cart doesn't return there.
    if (backTo((page) => page.pathname !== window.location.pathname && !page.searchParams.has("edit"))) return;
    if (!knowsEarlierPages() && window.history.length > 1) return router.back();
    // Beside an offer the legal pages open in their own tab. The browser keeps a tab that it didn't open itself.
    window.close();
    router.push(fallback);
  };
}

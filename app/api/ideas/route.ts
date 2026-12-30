import { clientIp, guardedCall, underHourlyLimit } from "@/lib/guard";
import { MAX_WORDS } from "@/lib/giftIdeas";
import { IDEAS_MAX_TOKENS, IDEAS_MODEL, IDEAS_SCHEMA, IDEAS_SYSTEM, ideasFrom, ideasMessage } from "@/lib/giftIdeasAi";
import { getGift, MAX_NAME } from "@/lib/gifts";

export const maxDuration = 30;

/** Far more than someone needs who is trying out words. */
const PER_HOUR = 20;

const clean = (value: unknown, most: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, most) : "");

/** Designs for a few words about someone. `ideas` is null when Claude can't be asked now; the editor then uses its free list. */
export async function POST(request: Request) {
  const none = () => Response.json({ ideas: null });
  if (!process.env.ANTHROPIC_API_KEY) return none();

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const words = clean(body?.words, MAX_WORDS);
  const gift = getGift(String(body?.gift));
  if (words.length < 2 || !gift) return Response.json({ ideas: null }, { status: 400 });

  const ip = clientIp(request.headers);
  try {
    if (!(await underHourlyLimit("ideas", ip, PER_HOUR))) return none();
    // It has the limit above, so trying out words doesn't use up the free pictures. The guard counts whole cents:
    // this costs less than a tenth of one, so today's budget is never passed.
    const asked = await guardedCall({ kind: "free", feature: "gift-ideas", ip, costCents: 1, tries: 0 }, (p) =>
      p.claude.ask({ model: IDEAS_MODEL, system: IDEAS_SYSTEM, message: ideasMessage(words, clean(body?.name, MAX_NAME), gift.name), schema: IDEAS_SCHEMA, maxTokens: IDEAS_MAX_TOKENS }));
    return asked.ok ? Response.json({ ideas: ideasFrom(asked.value) }) : none();
  } catch (err) {
    // Without the visitor's words, which can be in the message of an error.
    console.error("[ideas] failed", err instanceof Error ? err.name : "unknown");
    return none();
  }
}

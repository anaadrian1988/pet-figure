import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { getGeneration } from "@/lib/supabase";
import { getProduct } from "@/lib/products";
import { getStyle } from "@/lib/styles";
import { startCheckout } from "./actions";
import PaymentPoller from "./PaymentPoller";
import { showWithdrawalNotice } from "@/lib/region";
import MyFigures, { RememberFigure } from "@/components/MyFigures";
import { markPaidFromSession, stripe } from "@/lib/stripe";

export async function generateMetadata({ params }: PageProps<"/result/[id]">): Promise<Metadata> {
  const { id } = await params;
  const gen = await getGeneration(id);
  if (!gen) return { title: "Figure not found · PetFigure" };
  return {
    title: `${gen.pet_name} the Action Figure · PetFigure`,
    openGraph: { images: [gen.preview_url] },
    robots: { index: false },
  };
}

export default function ResultPage(props: PageProps<"/result/[id]">) {
  return (
    <main className="flex-1">
      <header className="mx-auto flex h-[70px] max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-display text-xl">
          Un<span className="text-toy-red">boxd</span>
        </Link>
      </header>
      <Suspense fallback={<ResultSkeleton />}>
        <Result {...props} />
      </Suspense>
    </main>
  );
}

async function Result({ params, searchParams }: PageProps<"/result/[id]">) {
  const [{ id }, sp, requestHeaders] = await Promise.all([params, searchParams, headers()]);
  // EU/EEA/UK visitors see a short note that the 14-day cancellation period ends on delivery.
  // Locally, ?country=US previews the non-EU view (ignored in production).
  const withdrawalNotice = showWithdrawalNotice(requestHeaders, typeof sp.country === "string" ? sp.country : null);
  const gen = await getGeneration(id);
  if (!gen) notFound();

  const preset = getStyle(gen.style)?.getOption(gen.preset);
  const price = getProduct()?.price.label;
  const justPaid = sp.checkout === "success";

  // Coming back from Stripe: confirm the session directly so the unlock doesn't wait on the webhook.
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : null;
  if (!gen.is_paid && sessionId?.startsWith("cs_")) {
    try {
      const session = await stripe().checkout.sessions.retrieve(sessionId);
      if (session.metadata?.generation_id === gen.id && session.payment_status === "paid") {
        await markPaidFromSession(session);
        gen.is_paid = true;
      }
    } catch (err) {
      console.error("[result] could not confirm Stripe session", err);
    }
  }

  return (
    <>
    <RememberFigure id={gen.id} />
    {/* On desktop the figure is sized to the window height so the figure and the offer
        fit on one screen side by side; no pinned panel scrolling past a taller image. */}
    <section className="mx-auto grid max-w-5xl gap-8 px-4 pb-10 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
      {/* Figure */}
      <div className="relative mx-auto w-full max-w-md md:w-auto md:max-w-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={gen.preview_url}
          alt={`${gen.pet_name} as a ${preset?.label ?? ""} action figure`}
          width={896}
          height={1152}
          className="w-full rounded-3xl border-4 border-ink bg-white toy-shadow-lg md:h-[min(calc(100svh-8rem),40rem)] md:w-auto"
        />
        {!gen.is_paid && (
          <span className="absolute -right-2 -top-3 rotate-6 rounded-full border-2 border-ink bg-toy-yellow px-3 py-1 text-xs font-black uppercase">
            Preview
          </span>
        )}
      </div>

      {/* Offer */}
      <div className="md:max-w-md">
        {gen.is_paid ? (
          <div className="rounded-3xl border-4 border-ink bg-white p-6 toy-shadow-lg">
            <p className="font-display text-sm text-toy-red">Unlocked 🎉</p>
            <h1 className="mt-1 font-display text-3xl leading-tight">{gen.pet_name} is ready!</h1>
            <p className="mt-2 text-ink/75">Your HD figure has no watermark and is ready to print, frame or share.</p>
            <a
              href={`/api/download/${gen.id}`}
              className="mt-6 block rounded-2xl border-4 border-ink bg-toy-red px-6 py-4 text-center font-display text-lg text-white toy-shadow transition active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              Download HD PNG ↓
            </a>
            <Link href="/#make" className="mt-4 block text-center text-sm font-semibold underline underline-offset-4">
              Make another figure
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {justPaid && <PaymentPoller />}
            <div className="rounded-3xl border-4 border-ink bg-white p-6 toy-shadow-lg">
              <p className="font-display text-sm text-toy-red">Meet your figure</p>
              <h1 className="mt-1 font-display text-3xl leading-tight">
                {gen.pet_name}, {preset?.tagline ?? "Collector Edition"}
              </h1>
              <p className="mt-2 text-ink/75">Love it? Unlock the full-quality version without the watermark.</p>

              <ul className="mt-5 space-y-2 text-sm font-semibold">
                <li>✅ Crisp 896×1152 HD PNG</li>
                <li>✅ No watermark</li>
                <li>✅ Instant download, yours forever</li>
                <li>✅ Perfect for prints, mugs &amp; gifts</li>
              </ul>

              <form action={startCheckout} className="mt-6">
                <input type="hidden" name="id" value={gen.id} />
                <button
                  type="submit"
                  className="cursor-paw w-full rounded-2xl border-4 border-ink bg-toy-red px-6 py-4 font-display text-lg text-white toy-shadow transition active:translate-x-1 active:translate-y-1 active:shadow-none"
                >
                  Unlock HD · {price}
                </button>
              </form>
              <p className="mt-3 text-center text-xs text-ink/60">One-time payment · Secure checkout by Stripe · Pay in your local currency</p>
              {withdrawalNotice && (
                <>
                  <hr className="mx-auto mt-2.5 w-2/3 border-ink/15" />
                  <p className="mt-2.5 text-center text-xs text-ink">
                    Delivered instantly: the 14-day cancellation period ends once your figure is unlocked.
                  </p>
                </>
              )}
            </div>

            <Link href="/#make" className="block text-center text-sm font-semibold underline underline-offset-4">
              Try a different accessory pack
            </Link>
          </div>
        )}
      </div>
    </section>
    {/* Other figures made in this browser: tap one to go back to it (and unlock it instead). */}
    <div className="pb-16">
      <MyFigures excludeId={gen.id} title="Your other figures" />
    </div>
    </>
  );
}

function ResultSkeleton() {
  return (
    <section className="mx-auto grid max-w-5xl gap-8 px-4 pb-16 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
      <div className="mx-auto aspect-[896/1152] w-full max-w-md animate-pulse rounded-3xl border-4 border-ink/20 bg-white md:h-[min(calc(100svh-8rem),40rem)] md:w-auto" />
      <div className="h-80 animate-pulse rounded-3xl border-4 border-ink/20 bg-white md:max-w-md" />
    </section>
  );
}

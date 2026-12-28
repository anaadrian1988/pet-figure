import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { getGeneration } from "@/lib/supabase";
import { getProduct } from "@/lib/products";
import { getStyle } from "@/lib/styles";
import { asCountry } from "@/lib/countries";
import { currencyOf, formatPrice } from "@/lib/money";
import { figureProducts } from "@/lib/pricing";
import SavedFigureExperience from "@/components/figure/SavedFigureExperience";
import { startCheckout } from "./actions";
import PaymentPoller from "./PaymentPoller";
import { showWithdrawalNotice, visitorCountry } from "@/lib/region";
import { RememberFigure } from "@/components/MyFigures";
import BackLink from "@/components/BackLink";
import SiteHeader from "@/components/SiteHeader";
import PurchaseInfo from "@/components/PurchaseInfo";
import CopyLinkButton from "@/components/CopyLinkButton";
import DifferentPackLink from "@/components/DifferentPackLink";
import { markPaidFromSession, stripe } from "@/lib/stripe";
import { figureName } from "@/lib/presets";
import BoxNameEditor from "./BoxNameEditor";

// Wait for the design instead of showing empty boxes first. It arrives in about 200ms, but React keeps a
// placeholder on screen for at least 300ms. Links here show LinkProgress if it takes longer.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/result/[id]">): Promise<Metadata> {
  const { id } = await params;
  const gen = await getGeneration(id);
  if (!gen) return { title: "Figure not found · Unboxd" };
  return {
    title: `${figureName(gen.pet_name, gen.preset)} the Action Figure · Unboxd`,
    openGraph: { images: [gen.preview_url] },
    robots: { index: false },
  };
}

function RetroCheck() {
  return (
    <span
      aria-hidden
      className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-[0.5px] border-ink bg-toy-yellow"
    >
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.2 6.3L4.8 8.9L9.8 3.4" />
      </svg>
    </span>
  );
}

export default function ResultPage(props: PageProps<"/result/[id]">) {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader back={<BackLink icon fallback="/my-designs" />} />
      <Result {...props} />
    </main>
  );
}

async function Result({ params, searchParams }: PageProps<"/result/[id]">) {
  const [{ id }, sp, requestHeaders] = await Promise.all([params, searchParams, headers()]);
  // EU/EEA/UK visitors see a short note that the 14-day cancellation period ends on delivery.
  // Locally, ?country=US previews the non-EU view (ignored in production).
  const override = typeof sp.country === "string" ? sp.country : null;
  const withdrawalNotice = showWithdrawalNotice(requestHeaders, override);
  const gen = await getGeneration(id);
  if (!gen) notFound();

  const style = getStyle(gen.style);
  const preset = style?.getOption(gen.preset);
  const name = figureName(gen.pet_name, gen.preset);
  const country = asCountry(visitorCountry(requestHeaders, override));
  const currency = currencyOf(country);
  const price = formatPrice(getProduct()!.price[currency], currency);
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

  if (!gen.is_paid && !justPaid && style?.id === "pet-figure" && preset) {
    return (
      <>
        <RememberFigure id={gen.id} />
        <SavedFigureExperience
          key={gen.id}
          packId={gen.preset}
          products={figureProducts}
          initial={{
            id: gen.id,
            name: gen.pet_name,
            age: gen.age_label,
            previewUrl: gen.preview_url,
            editable: !!gen.art_path,
            withdrawalNotice,
            country: visitorCountry(requestHeaders, override),
          }}
        />
      </>
    );
  }

  return (
    <>
    <RememberFigure id={gen.id} />
    {/* On desktop the figure is sized to the window height so the figure and the offer
        fit on one screen side by side; no pinned panel scrolling past a taller image. */}
    <section className="mx-auto grid max-w-5xl gap-8 px-4 pb-10 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
      {/* Figure */}
      <div className="animate-card-reveal relative mx-auto w-full max-w-md md:w-auto md:max-w-none">
        <div className="relative overflow-hidden rounded-3xl border-[0.5px] border-ink bg-white transition-transform duration-200 hover:-rotate-1">
          {/* Once paid, the clean picture; the download route checks the payment itself. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={gen.is_paid ? `/api/download/${gen.id}` : gen.preview_url}
            alt={`${name} as a ${preset?.label ?? ""} action figure`}
            width={896}
            height={1152}
            className="block w-full md:h-[min(calc(100svh-8.5rem),40rem)] md:w-auto"
          />
          <div className="blister-sheen pointer-events-none absolute inset-0" />
        </div>
        {!gen.is_paid ? (
          <span className="absolute -right-2 -top-3 rotate-6 rounded-full border-[0.5px] border-ink bg-toy-yellow px-3 py-1 text-xs font-black uppercase">
            Preview
          </span>
        ) : (
          <span className="absolute -right-2 -top-3 -rotate-3 rounded-full border-[0.5px] border-ink bg-toy-mint px-3 py-1 text-xs font-black uppercase">
            ★ Unlocked
          </span>
        )}
      </div>

      {/* Offer */}
      <div className="md:max-w-md">
        {gen.is_paid ? (
          <div className="rounded-3xl border-[0.5px] border-ink bg-white p-6">
            <p className="font-display text-sm text-toy-red">Unlocked 🎉</p>
            <h1 className="mt-1 font-display text-3xl leading-tight">{name} is ready!</h1>
            <p className="mt-2 font-medium text-ink/75">Your digital download has no watermark and is ready to print, frame or share.</p>
            <a
              href={`/api/download/${gen.id}`}
              className="btn-tint mt-6 block rounded-2xl border-[0.5px] border-ink bg-toy-red px-6 py-4 text-center font-display text-lg text-white"
            >
              Download your figure ↓
            </a>
            <CopyLinkButton />
            <Link href="/action-figure" className="mt-4 block text-center text-sm font-bold underline underline-offset-4">
              Make another figure
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {justPaid && <PaymentPoller />}
            <div className="rounded-3xl border-[0.5px] border-ink bg-white p-6">
              <p className="font-display text-sm text-toy-red">Meet your figure</p>
              <h1 className="mt-1 font-display text-3xl leading-tight">
                {name}, {preset?.tagline ?? "Collector Edition"}
              </h1>
              <p className="mt-2 font-medium text-ink/75">Love it? Unlock the full-quality version without the watermark.</p>
              {/* Figures made before the plain artwork was saved keep the name they were made with. */}
              {gen.art_path && <BoxNameEditor key={`${gen.pet_name}|${gen.age_label}`} id={gen.id} name={gen.pet_name} age={gen.age_label} />}

              <ul className="mt-5 space-y-2.5 text-sm font-bold">
                {[
                  "Digital download (PNG, 896×1152)",
                  "No watermark",
                  "Ready instantly, yours forever",
                  "Ready to print, frame or share",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <RetroCheck />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <form action={startCheckout} className="mt-6">
                <input type="hidden" name="id" value={gen.id} />
                <input type="hidden" name="country" value={country ?? ""} />
                <button
                  type="submit"
                  className="btn-tint cursor-paw w-full rounded-2xl border-[0.5px] border-ink bg-toy-red px-6 py-4 font-display text-lg text-white"
                >
                  Download · {price}
                </button>
              </form>
              <p className="mt-3 text-center text-xs font-medium text-ink/60">One-time payment · Secure checkout by Stripe · Pay in your local currency</p>
              {withdrawalNotice && (
                <>
                  <hr className="mx-auto mt-2.5 w-2/3 border-ink/15" />
                  <p className="mt-2.5 text-center text-xs text-ink">
                    Delivered instantly: the 14-day cancellation period ends once your figure is unlocked.
                  </p>
                </>
              )}
            </div>

            <PurchaseInfo />
            <DifferentPackLink packId={gen.preset} />
          </div>
        )}
      </div>
    </section>
    </>
  );
}

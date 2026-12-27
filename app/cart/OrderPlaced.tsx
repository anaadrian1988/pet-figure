import Link from "next/link";
import { Download } from "lucide-react";
import type { PlacedOrder } from "@/lib/orders";
import ClearCart from "./ClearCart";
import Parcels from "./Parcels";

/** The thank-you page after paying for a cart. `order` is null while the bank is still confirming the payment. */
export default function OrderPlaced({ order, sessionId }: { order: PlacedOrder | null; sessionId: string }) {
  const designs = order ? [...new Map(order.lines.map((line) => [line.id, line])).values()] : [];
  return (
    <div className="mx-auto w-full max-w-[640px] px-4 pt-1 pb-10 text-[15px]/[1.5] font-medium md:pt-[30px]">
      {order && <ClearCart sessionId={sessionId} />}
      <h1 className="font-display text-[clamp(21px,6.2vw,24px)]/[1.2] tracking-[-.02em] max-md:mx-1 md:text-[42px]/[1.14] md:tracking-[-.035em]">
        Thank <span className="text-toy-red">you!</span>
      </h1>
      <div className="mt-3 rounded-3xl bg-white p-4 shadow-[0_2px_8px_#1414140d] md:mt-6 md:p-6">
        {order ? (
          <>
            <p>We’ve got your order{order.email && <>, and a confirmation is on its way to <strong className="break-words">{order.email}</strong></>}.</p>
            <ul className="mt-3">
              {order.lines.map((line) => (
                <li key={line.id + line.product} className="flex items-center gap-3 border-t border-[#14141414] py-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the same hosted preview file as in the cart */}
                  <img src={line.previewUrl} alt="" className="h-[67px] w-[52px] flex-none figure-corners bg-cream object-cover" />
                  <span className="min-w-0 flex-1"><strong className="block truncate">{line.name}</strong><span className="text-[13px] text-[#54504a]">{line.product}</span></span>
                  <span className="font-bold">× {line.quantity}</span>
                </li>
              ))}
            </ul>
            <Parcels parcels={order.parcels} />
            <h2 className="mt-5 font-bold">Your free digital downloads</h2>
            <ul className="mt-2 grid gap-2">
              {designs.map((design) => (
                <li key={design.id}>
                  <a href={`/api/download/${design.id}`} className="flex min-h-11 items-center gap-2 rounded-[13px] px-4 font-bold shadow-[inset_0_0_0_1.5px_#14141426] hover:bg-[#fff5dc]">
                    <Download size={17} aria-hidden /> <span className="truncate">{design.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>Your payment is being confirmed. We’ll email you as soon as it’s done, and your cart stays here until then.</p>
        )}
        <Link href="/action-figure" className="mt-5 block text-center text-sm font-bold underline underline-offset-4">Make another figure</Link>
      </div>
    </div>
  );
}

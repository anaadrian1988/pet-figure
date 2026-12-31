import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Bungee, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
// Before the components: this file sets the order of the style layers, and theirs have to come after it.
import "./globals.css";
import CartWindow from "@/components/CartWindow";
import EarlyMenu from "@/components/EarlyMenu";
import FreshStart from "@/components/FreshStart";
import LegalWindow from "@/components/legal/LegalWindow";
import LoadingLine from "@/components/LoadingLine";
import PageFade from "@/components/PageFade";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import { figureProducts } from "@/lib/pricing";

const bungee = Bungee({ variable: "--font-bungee", weight: "400", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Unboxd: Personalised retro gifts from your photos",
  description:
    "Turn your favourite photos into retro collectible action figures, storybooks, mugs and more. Free preview in about 30 seconds.",
};

export const viewport: Viewport = {
  themeColor: "#e5262e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${bungee.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <EarlyMenu />
        <FreshStart />
        {children}
        <CartWindow products={figureProducts} />
        <LegalWindow retentionDays={UNPAID_RETENTION_DAYS} />
        {/* Reading the address on pages like /result/[id] has to wait for the request. */}
        <Suspense><PageFade /><LoadingLine /></Suspense>
        <Analytics />
      </body>
    </html>
  );
}

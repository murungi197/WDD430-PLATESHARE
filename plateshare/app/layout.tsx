import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3000"),
  title: {
    default: "PlateShare | Food, recipes, and meal plans",
    template: "%s | PlateShare",
  },
  description:
    "Share surplus food, discover community recipes, and organize meals for the week.",
  openGraph: {
    type: "website",
    siteName: "PlateShare",
    title: "PlateShare | Food, recipes, and meal plans",
    description:
      "Share surplus food, discover community recipes, and organize meals for the week.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "PlateShare — Good food, shared locally",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PlateShare | Food, recipes, and meal plans",
    description:
      "Share surplus food, discover community recipes, and organize meals for the week.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
        <footer className="border-t border-emerald-950/10 bg-white">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-slate-600 sm:px-8">
            <p>PlateShare — Good food, shared locally</p>
            <nav aria-label="Legal" className="flex flex-wrap gap-4">
              <Link className="hover:text-emerald-800" href="/community-guidelines">Community guidelines</Link>
              <Link className="hover:text-emerald-800" href="/privacy">Privacy</Link>
              <Link className="hover:text-emerald-800" href="/terms">Terms</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

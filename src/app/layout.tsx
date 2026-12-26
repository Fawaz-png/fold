import type { Metadata } from "next";
import { Bodoni_Moda, DM_Sans, Space_Mono } from "next/font/google";
import "./globals.css";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-bodoni-moda",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  // Add `metadataBase: new URL("https://your-vercel-url.vercel.app")` once deployed
  title: "FOLD — Small-Batch Lagos Parfaits",
  description:
    "Thick Greek yogurt, slow-cooked fruit compotes, and crunchy granola packed separately. Wed / Fri / Sun drops across Lagos.",
  openGraph: {
    title: "FOLD — Thick yogurt. Loud crunch.",
    description:
      "Small-batch Lagos parfait drops. Book your cup before cutoff on WhatsApp.",
    type: "website",
    images: [
      {
        url: "/images/og-fold.jpg",
        width: 1200,
        height: 630,
        alt: "FOLD Berry Riot parfait with honey pouring",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodoniModa.variable} ${dmSans.variable} ${spaceMono.variable}`}
    >
      <body className="min-h-screen bg-cream font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
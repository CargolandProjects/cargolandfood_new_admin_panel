import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { satoshi } from "./fonts";
import { SessionProvider } from "@/lib/providers/SessionProvider";
import { getUserFromCookie } from "@/lib/api/auth";
import Providers from "./Providers";
import { cn } from "@/lib/utils";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const adminUrl =
  process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.cargolandfood.com";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F16622",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(adminUrl),
  title: {
    default: "Cargoland Admin",
    template: "%s | Cargoland Admin",
  },
  description:
    "Internal CargolandFood administration portal for managing vendors, riders, orders, zones, promotions and platform operations.",
  applicationName: "Cargoland Admin",
  authors: [{ name: "CargolandFood" }],
  creator: "CargolandFood",
  publisher: "CargolandFood",

  // Hard block — admin must never be indexed or cached by search engines
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      "max-video-preview": -1,
      "max-image-preview": "none",
      "max-snippet": -1,
    },
  },

  // Don't auto-link phones/emails/addresses on mobile
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  // Don't leak admin URLs to external sites when navigating away
  referrer: "no-referrer",

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  other: {
    // Belt-and-suspenders for crawlers that read their own meta tags
    "googlebot-news": "noindex, nofollow",
    bingbot: "noindex, nofollow",
    yandexbot: "noindex, nofollow",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUserFromCookie();
  return (
    <html lang="en" className={cn("font-sans", satoshi.variable)}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <SessionProvider user={user}>{children}</SessionProvider>
        </Providers>
      </body>
    </html>
  );
}

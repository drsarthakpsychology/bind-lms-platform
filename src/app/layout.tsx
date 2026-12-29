import { appUrl as liveAppUrl } from "@/lib/app-url";
import { CVD_BOOT_SCRIPT } from "@/lib/a11y/colour-blind";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist_Mono, Source_Serif_4 } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { appPixel, appPixelDigits, appSans } from "./app-fonts";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { PageViewTracker } from "@/components/analytics/page-view";
import { NavProgress } from "@/components/navigation/nav-progress";
import { BRAND } from "@/lib/brand";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Archivo (app-fonts.ts) is every word on screen; Geist Sans only ever sat
// behind it, so it is gone. The serif shows in a few quotes deep in the lab
// and casebook, so it is not preloaded on every page.
const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  preload: false,
});

const siteUrl = liveAppUrl();

// Safe-area + keyboard viewport:
// - `viewportFit: "cover"` makes env(safe-area-inset-*) non-zero on iOS
//   notched devices (bottom nav / composer / headers can clear the notch).
// - `interactiveWidget: "resizes-content"` makes Android Chrome resize the
//   layout viewport when the on-screen keyboard opens, so the chat composer
//   in a 100dvh container stays above the keyboard without JS hacks.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: BRAND.name,
    template: `%s · ${BRAND.shortName}`,
  },
  description: BRAND.description,
  applicationName: BRAND.shortName,
  appleWebApp: { title: BRAND.shortName },
  // Bing Webmaster Tools site verification (msvalidate.01).
  verification: {
    other: {
      "msvalidate.01": "1527DED498F3B981F06E14F3E852002A",
    },
  },
  // The public site (/, /waitlist) is indexable. The LMS routes opt out in the
  // (dashboard) layout; /login, /expired and /verify opt out individually.
  robots: { index: true, follow: true },
  openGraph: {
    title: BRAND.name,
    description: BRAND.description,
    url: siteUrl,
    siteName: BRAND.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.name,
    description: BRAND.description,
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
      suppressHydrationWarning
      className={`${geistMono.variable} ${sourceSerif.variable} ${appSans.variable} ${appPixel.variable} ${appPixelDigits.variable} h-full antialiased`}
    >
      <head>
        {/* Colour-blind mode before first paint (per-device preference). */}
        <script dangerouslySetInnerHTML={{ __html: CVD_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          {/* A thin bar the moment a page change starts (pressed links dim too). */}
          <NavProgress />
          {children}
          <Toaster />
          {/* Vercel Web Analytics (traffic stats) + Speed Insights (real-user
              Core Web Vitals). No-op when the deployment's plan/feature isn't
              enabled. They auto-detect the Vercel deployment. This is the
              zero-key stats + performance-tracking layer; PostHog adds
              event-level funnel tracking on top (see @/lib/analytics). */}
          <Analytics />
          <SpeedInsights />
          {/* PostHog pageview tracking on route change. useSearchParams needs
              a Suspense boundary to prerender statically. No-op without a
              NEXT_PUBLIC_POSTHOG_KEY. */}
          <Suspense>
            <PageViewTracker />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}

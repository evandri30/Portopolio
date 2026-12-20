import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import MotionProvider from "@/components/layout/MotionProvider";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { profile } from "@/data/profile";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["wdth", "opsz"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const title = `${profile.name} — ${profile.role}`;
const description = `Portfolio of ${profile.name}. ${profile.tagline}`;

// Vercel sets this at build time; resolves absolute URLs for the Open Graph image.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

// Matches the inline start states framer-motion writes (opacity:0, clip-path wipes, the name's and navbar's
// translateY(105%/-110%), the timeline dots' scale(0)). Scroll-progress bars (scaleX/scaleY) stay hidden on purpose.
const NO_JS_CSS =
  '[style*="opacity:0"],[style*="clip-path"],[style*="105%"],[style*="110%"],[style*="scale(0)"]{opacity:1!important;clip-path:none!important;transform:none!important}';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  authors: [{ name: profile.name }],
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${bricolage.variable} ${jetbrains.variable} font-sans antialiased`}>
        {/* Motion renders hidden start states into the HTML; without JS they would never animate in. */}
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: NO_JS_CSS }} />
        </noscript>
        <MotionProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </MotionProvider>
      </body>
    </html>
  );
}

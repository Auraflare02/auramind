import "./globals.css";
import type { Metadata } from "next";
import { Be_Vietnam_Pro, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import { IntroCurtain } from "@/components/ui/IntroCurtain";
import JsonLd from "@/components/seo/JsonLd";
import {
  SITE_URL,
  getOrganizationSchema,
  getWebSiteSchema,
  getSoftwareApplicationSchema,
} from "@/lib/seo/config";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vietnam",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AuraMind AI – Your Personal AI Accountability & Productivity Assistant",
    template: "%s | AuraMind AI",
  },
  description:
    "Discover AuraMind, an AI-powered productivity and accountability platform that helps you set goals, create personalised schedules, track progress and stay consistent.",
  applicationName: "AuraMind",
  keywords: [
    "AuraMind",
    "AuraMind AI",
    "AI Accountability Assistant",
    "AI Productivity App",
    "AI Goal Planner",
    "30-day timetable",
    "WhatsApp accountability",
    "AI Calling Assistant",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon-32x32.png?v=3", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=3", sizes: "16x16", type: "image/png" },
      { url: "/favicon.ico?v=3" },
    ],
    shortcut: ["/favicon-32x32.png?v=3"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  verification: {
    google: "google8a203efe90ab4162",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${beVietnamPro.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0a0b" />
        <meta name="google-site-verification" content="google8a203efe90ab4162" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap"
        />
        <JsonLd data={[getOrganizationSchema(), getWebSiteSchema(), getSoftwareApplicationSchema()]} />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('auramind_theme')||'dark';document.documentElement.setAttribute('data-theme',s);document.documentElement.classList.remove('dark','light');document.documentElement.classList.add(s);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',s==='light'?'#f7f6f2':'#0a0a0b');}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <IntroCurtain />
        <Navbar />
        <main style={{ flex: 1 }}>{children}</main>
        <MobileBottomNav />
        <Footer />
      </body>
    </html>
  );
}

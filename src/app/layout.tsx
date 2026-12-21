import { ThemeProvider } from "@/components/theme-provider";
import { fillName, portfolio } from "@/lib/config";
import { THEME_NAMES } from "@/lib/config/types";
import { THEME_STORAGE_KEY } from "@/lib/themes";
import { cn } from "@/lib/utils";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Mona_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";

// Covers names such as Nguyễn, Łukasz or Ẹniọlá. A few letters, like the Yoruba
// Ṣ, aren't in this typeface; those use the device's own sans-serif.
const sans = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans", display: "swap", fallback: ["system-ui", "Roboto", "Arial", "sans-serif"] });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const { site, profile, hero } = portfolio;
const description = fillName(hero.intro, profile.name);
const title = `${profile.name} · ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  keywords: site.keywords,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: profile.name,
    title,
    description,
    locale: site.language.replace("-", "_"),
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: site.twitterHandle || undefined,
  },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  ...(site.googleSiteVerification ? { verification: { google: site.googleSiteVerification } } : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#171717" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Applies a visitor's saved color theme before the first paint (no flash).
const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t&&${JSON.stringify(THEME_NAMES)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(site.googleAnalyticsId ?? "") ? site.googleAnalyticsId : undefined;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={site.language} data-theme={site.theme} suppressHydrationWarning>
      <head>
        {site.showThemePicker && <script dangerouslySetInnerHTML={{ __html: themeScript }} />}
      </head>
      <body className={cn("relative min-h-dvh bg-background font-sans text-foreground antialiased", sans.variable, geistMono.variable)}>
        <ThemeProvider attribute="class" defaultTheme={site.colorMode} enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { frFR } from "@clerk/localizations";
import { Geist_Mono, Poppins } from "next/font/google";
import { BreakingTicker } from "@/components/public/breaking-ticker";
import { SiteHeader } from "@/components/public/site-header";
import { ScrollProgress } from "@/components/public/scroll-progress";
import { BrowserNotificationPrompt } from "@/components/public/browser-notification-prompt";
import { ConvexClientProvider } from "@/components/convex-client-provider";
import { CopyProtection } from "@/components/copy-protection";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Axe Eco — L'information économique et financière de la zone franc africaine",
    template: "%s | Axe Eco",
  },
  description:
    "L'actualité économique et financière du Cameroun et de l'Afrique centrale.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${poppins.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider localization={frFR}>
          <ConvexClientProvider>
            <CopyProtection />
            <ScrollProgress />
            <SiteHeader />
            <BreakingTicker />
            {children}
            <BrowserNotificationPrompt />
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}

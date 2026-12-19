import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { AuthBootstrap } from "@repo/auth/components/auth-bootstrap";
import { ReferralListener } from "@repo/auth/components/referral-listener";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { cn } from "@repo/ui/lib/utils";
import { getSessionAction } from "@/features/auth/actions/auth.actions";
import { getCurrentAuth } from "@/lib/auth.server";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
  icons: [logo.src],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const initialSession = await getCurrentAuth();

  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <ReferralListener />
        <AuthBootstrap
          initialSession={initialSession}
          onGetSession={getSessionAction}
        >
          {children}
        </AuthBootstrap>
      </body>
    </html>
  );
}

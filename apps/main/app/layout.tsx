import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { MainAuthBootstrap } from "@/features/auth/components/main-auth-bootstrap";
import { ReferralListener } from "@repo/auth/components/referral-listener";
import { NotificationPermissionPrompt } from "@repo/common/components/notification-permission-prompt";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { cn } from "@repo/ui/lib/utils";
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
        <NotificationPermissionPrompt />
        <MainAuthBootstrap>{children}</MainAuthBootstrap>
      </body>
    </html>
  );
}

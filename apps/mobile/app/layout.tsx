import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { NotificationPermissionPrompt } from "@repo/common/components/notification-permission-prompt";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";
import { cn } from "@repo/ui/lib/utils";
import { MobileAuthProvider } from "@/features/auth/components/mobile-auth-provider";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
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
        <NotificationPermissionPrompt />
        <MobileAuthProvider>{children}</MobileAuthProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileRegisterView } from "@/features/auth/components/mobile-auth-views";

export const metadata: Metadata = {
  title: `Register - ${siteConfig.name}`,
  description: `Create an account on ${siteConfig.name}.`,
};

export default function RegisterPage() {
  return <MobileRegisterView />;
}

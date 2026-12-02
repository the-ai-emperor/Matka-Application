import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { RegisterSection } from "@/features/auth/components/register-section";

export const metadata: Metadata = {
  title: `Register - ${siteConfig.name}`,
  description: `Create an account on ${siteConfig.name}.`,
};

export default function RegisterPage() {
  return <RegisterSection />;
}

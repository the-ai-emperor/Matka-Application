import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientRegisterPage } from "@/features/auth/components/client-auth-pages";

export const metadata: Metadata = {
  title: `Register - ${siteConfig.name}`,
  description: `Create an account on ${siteConfig.name}.`,
};

export default function RegisterPage() {
  return <ClientRegisterPage />;
}

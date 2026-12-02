import { AppPageShell } from "@/features/app/components/app-page-shell";

export default function PaymentsPage() {
  return (
    <AppPageShell
      title="Payments"
      description="Payment options and deposit requests."
      links={[{ label: "Back to Funds", href: "/funds" }]}
    />
  );
}


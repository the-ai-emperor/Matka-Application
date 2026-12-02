import { AppPageShell } from "@/features/app/components/app-page-shell";

export default function FundsPage() {
  return (
    <AppPageShell
      title="Funds"
      description="Deposit, withdraw, and wallet activity."
      links={[
        { label: "Transactions", href: "/funds/transactions" },
        { label: "Payments", href: "/payments" },
      ]}
    />
  );
}


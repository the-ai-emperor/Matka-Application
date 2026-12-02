import { AppPageShell } from "@/features/app/components/app-page-shell";

export default function FundsTransactionsPage() {
  return (
    <AppPageShell
      title="Fund Transactions"
      description="Deposit and withdrawal history."
      links={[{ label: "Back to Funds", href: "/funds" }]}
    />
  );
}


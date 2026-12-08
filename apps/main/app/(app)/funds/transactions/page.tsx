import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import { listUserTransactions } from "@repo/transactions/server";
import { FundsTransactionsLedger } from "@/features/funds/components/funds-transactions-ledger";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Transaction History - ${siteConfig.name}`,
  description:
    "Filter and inspect your deposit, withdrawal, and betting transactions.",
};

export default async function FundsTransactionsPage() {
  const session = await getCurrentAuth();
  if (!session) {
    redirect("/login");
  }

  const initialData = await listUserTransactions(session.user, {
    page: 1,
    limit: 30,
  });

  return (
    <div className="space-y-3.5">
      <div className="min-w-0">
        <h1 className="truncate text-base font-bold text-foreground">
          Transaction History
        </h1>
        <p className="truncate text-xs text-muted-foreground">
          Filter and inspect your deposit, withdrawal, and betting transactions.
        </p>
      </div>

      <FundsTransactionsLedger initialData={initialData} />
    </div>
  );
}

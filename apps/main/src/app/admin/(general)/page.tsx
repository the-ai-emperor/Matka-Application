import { AdminPageShell } from "@/features/admin/components/admin-page-shell";

export default function AdminDashboardPage() {
  return (
    <AdminPageShell
      title="Dashboard Overview"
      description="Admin overview and quick section links."
      links={[
        { label: "Users", href: "/admin/users" },
        { label: "Transactions", href: "/admin/transactions" },
        { label: "Payments", href: "/admin/payments" },
        { label: "Declare Result", href: "/admin/main-market/declare-result" },
        { label: "Settings", href: "/admin/settings" },
      ]}
    />
  );
}


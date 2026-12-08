import { AdminPageShell } from "@/features/admin/components/admin-page-shell";

export default function AdminDashboardPage() {
  return (
    <AdminPageShell
      title="Dashboard Overview"
      description="Admin overview and quick section links."
      links={[
        { label: "Users", href: "/users" },
        { label: "Transactions", href: "/transactions" },
        { label: "Payments", href: "/payments" },
        { label: "Declare Result", href: "/declare-result" },
        { label: "Settings", href: "/settings" },
      ]}
    />
  );
}

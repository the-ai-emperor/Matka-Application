import { AdminPageShell } from "@/features/admin/components/admin-page-shell";

export default function AdminUsersPage() {
  return (
    <AdminPageShell
      title="Manage Users"
      description="Active and registered user accounts."
      links={[{ label: "Deleted Users", href: "/admin/users/deleted" }]}
    />
  );
}


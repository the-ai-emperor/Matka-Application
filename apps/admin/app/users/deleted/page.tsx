import { AdminPageShell } from "@/features/admin/components/admin-page-shell";

export const dynamic = "force-dynamic";

export default function AdminDeletedUsersPage() {
  return (
    <AdminPageShell
      title="Deleted Users"
      description="Archived and deleted user records."
      links={[{ label: "All Users", href: "/users" }]}
    />
  );
}

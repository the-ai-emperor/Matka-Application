import { UserDetailsView } from "@/features/admin/users/components/user-details-view";

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserDetailsView userId={id} />;
}


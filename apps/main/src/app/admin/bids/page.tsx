import { AdminPageShell } from "@/features/admin/components/admin-page-shell";

export default function AdminBidsPage() {
  return (
    <AdminPageShell
      title="All Bids"
      description="Combined bids across markets."
      links={[
        { label: "Main Market Bids", href: "/admin/main-market/bids" },
        { label: "Own Market Bids", href: "/admin/own-market/bids" },
      ]}
    />
  );
}


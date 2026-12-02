import { AppPageShell } from "@/features/app/components/app-page-shell";

export default function BidsPage() {
  return (
    <AppPageShell
      title="Bid History"
      description="Your placed bids will appear here."
      links={[
        { label: "Winning History", href: "/winning-history" },
        { label: "Markets", href: "/market" },
      ]}
    />
  );
}

